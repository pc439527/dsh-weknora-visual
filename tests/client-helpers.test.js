import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWikiIndexOverview,
  computeGraphFitTransform,
  computeGraphLayout,
  estimateTokenCount,
  filterAndSortDocuments,
  formatFullTime,
  getDocExt,
  isTableSeparator,
  mergeChunksWithOverlap,
  parseMarkdownBlocks,
  resolveQuickScopeCheckState,
  splitHtmlBreaks,
} from '../src/client-helpers.js';

test('parseMarkdownBlocks converts 1-column empty-header DOCX tables into callouts and drops empty shells', () => {
  const md = [
    'SS4 HANA 数据盘空间告警处理情况及扩容建议',
    '',
    '| |',
    '| --- |',
    '',
    '| |',
    '| --- |',
    '| 结论<br>SS4 HANA 数据盘曾达到约93% 使用率。建议增加 64GB。 |',
    '',
    '| 检查项 | 情况 | 结论 |',
    '| --- | --- | --- |',
    '| HANA Data | 237.68 GB | 容量风险 |',
  ].join('\n');

  assert.equal(isTableSeparator('| --- |'), true);
  assert.equal(isTableSeparator('| --- | --- |'), true);
  assert.equal(isTableSeparator('not a table'), false);

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'callout');
  assert.deepEqual(blocks[1].lines, ['结论', 'SS4 HANA 数据盘曾达到约93% 使用率。建议增加 64GB。']);
  assert.equal(blocks[2].type, 'table');
  assert.deepEqual(blocks[2].headers, ['检查项', '情况', '结论']);
  assert.equal(blocks[2].rows.length, 1);
  assert.deepEqual(splitHtmlBreaks('A<br>B<br/>C'), ['A', 'B', 'C']);
});

test('mergeChunksWithOverlap deduplicates repeated boundary lines and suffix/prefix overlaps', () => {
  const chunks = [
    { content: '告警情况\n\nSAP EarlyWatch Alert 提示容量告警。\n\nSAP 提示数据盘继续增长并耗尽时，HANA 数据库可能暂停运行。' },
    { content: 'SAP 提示数据盘继续增长并耗尽时，HANA 数据库可能暂停运行。\n\n建议本次 /hana/data 增加 64GB。' },
    { content: '建议本次 /hana/data 增加 64GB。扩容后预计降至 71.6%。' },
  ];
  const merged = mergeChunksWithOverlap(chunks);
  const occurrences = merged.split('HANA 数据库可能暂停运行。').length - 1;
  assert.equal(occurrences, 1);
  assert.ok(merged.includes('建议本次 /hana/data 增加 64GB。'));
  assert.ok(merged.includes('扩容后预计降至 71.6%。'));
  assert.equal(merged.split('增加 64GB。').length - 1, 1);
});

test('filterAndSortDocuments supports status, file type grouping, and sorting', () => {
  const docs = [
    { id: '1', fileName: 'b.pdf', fileSize: 500, parseStatus: 'completed', createdAt: '2026-12-10T01:00:00Z' },
    { id: '2', fileName: 'a.docx', fileSize: 2000, parseStatus: 'processing', createdAt: '2026-12-11T01:00:00Z' },
    { id: '3', fileName: 'c.xlsx', fileSize: 100, parseStatus: 'failed', createdAt: '2026-12-12T01:00:00Z' },
  ];

  assert.deepEqual(filterAndSortDocuments(docs, { extFilter: 'doc' }).map(d => d.id), ['2']);
  assert.deepEqual(filterAndSortDocuments(docs, { extFilter: 'xls' }).map(d => d.id), ['3']);
  assert.deepEqual(filterAndSortDocuments(docs, { statusFilter: 'failed' }).map(d => d.id), ['3']);
  assert.deepEqual(filterAndSortDocuments(docs, { sortBy: 'size', sortDir: 'desc' }).map(d => d.id), ['2', '1', '3']);
  assert.deepEqual(filterAndSortDocuments(docs, { sortBy: 'name', sortDir: 'asc' }).map(d => d.id), ['2', '1', '3']);
});

test('computeGraphLayout produces non-overlapping clusters and well-bounded fit transform for large graphs', () => {
  const nodes = [];
  const edges = [];
  for (let i = 0; i < 120; i++) {
    const prefix = i < 60 ? '其他主题' : i < 85 ? 'SAP S4HANA' : i < 105 ? 'HANA DB' : '泛微 OA';
    nodes.push({ id: `n${i}`, title: `${prefix} 节点 ${i}`, slug: `s-${i}`, pageType: i % 2 === 0 ? 'entity' : 'concept' });
    if (i > 0) edges.push({ source: `n${i - 1}`, target: `n${i}` });
  }

  const clusterLayout = computeGraphLayout(nodes, edges, 'cluster', '其他领域');
  assert.equal(clusterLayout.positions.length, 120);
  assert.ok(clusterLayout.clusters.length >= 4);

  // Verify cluster halos do not collapse on top of each other
  for (let a = 0; a < clusterLayout.clusters.length; a++) {
    for (let b = a + 1; b < clusterLayout.clusters.length; b++) {
      const ca = clusterLayout.clusters[a];
      const cb = clusterLayout.clusters[b];
      const dist = Math.hypot(cb.x - ca.x, cb.y - ca.y);
      assert.ok(dist > Math.min(ca.r, cb.r), `Cluster ${ca.label} and ${cb.label} should stay separated (dist=${dist})`);
    }
  }

  const tf = computeGraphFitTransform(clusterLayout.positions, clusterLayout.clusters);
  assert.ok(tf.zoom >= 0.28 && tf.zoom <= 1.8);
  assert.ok(Number.isFinite(tf.pan.x) && Number.isFinite(tf.pan.y));
});

test('buildWikiIndexOverview summarizes categories and summaries when index body is blank', () => {
  const pages = [
    { slug: 'index', title: 'Wiki Index', pageType: 'index' },
    { slug: 'p1', title: 'DS4', pageType: 'entity', folderName: '应用系统', updatedAt: '2026-12-11T10:00:00Z' },
    { slug: 'p2', title: 'QS4', pageType: 'entity', folderName: '应用系统', updatedAt: '2026-12-12T10:00:00Z' },
    { slug: 'p3', title: 'Transport Request', pageType: 'concept', folderName: '概念' },
    { slug: 's1', title: 'ss4.html - Summary', pageType: 'summary' },
  ];
  const ov = buildWikiIndexOverview(pages);
  assert.equal(ov.totalPages, 4);
  assert.equal(ov.knowledgeCount, 3);
  assert.equal(ov.summaryCount, 1);
  assert.equal(ov.categoryCount, 2);
  assert.equal(ov.categories[0].name, '应用系统');
  assert.equal(ov.categories[0].count, 2);
  assert.equal(ov.recent[0].slug, 'p2');
});

test('resolveQuickScopeCheckState marks settings default clearly even before toggle is enabled', () => {
  const offDefault = resolveQuickScopeCheckState({
    enabled: false,
    overrides: { knowledgeBaseIds: null },
    effective: { knowledgeBaseIds: [] },
    kbs: [{ id: 'kb-1', name: 'PC9527' }],
  });
  assert.equal(offDefault.defaultRowChecked, true);
  assert.equal(offDefault.usingSettingsDefault, true);

  const explicitKb = resolveQuickScopeCheckState({
    enabled: true,
    overrides: { knowledgeBaseIds: ['kb-1'] },
    effective: { knowledgeBaseIds: ['kb-1'] },
    kbs: [{ id: 'kb-1', name: 'PC9527' }],
  });
  assert.equal(explicitKb.defaultRowChecked, false);
  assert.deepEqual(explicitKb.activeKbIds, ['kb-1']);
});

test('formatters compute token estimates, full timestamps, and file extensions accurately', () => {
  assert.ok(estimateTokenCount('SS4 HANA 容量评估报告') >= 8);
  assert.match(formatFullTime('2026-12-11T09:05:03Z'), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  assert.equal(getDocExt({ fileName: 'report.XLSX' }), 'xlsx');
  assert.equal(getDocExt({ type: 'faq', title: 'Q1' }), 'faq');
  assert.equal(getDocExt({ type: 'manual', title: 'Note' }), 'md');
});
