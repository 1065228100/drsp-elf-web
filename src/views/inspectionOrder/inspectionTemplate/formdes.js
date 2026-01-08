//巡检模板 - 列表表头
export const templateTableRules = [
  { label: '巡检模板编号', prop: 'orderNo', width: 100, disabeldSetHeader: true },
  { label: '巡检模板名称', prop: 'name', showOverflowTooltip: true, setHeader: true },
  { label: '巡检内容', slot: true, prop: 'content', width: 80, showOverflowTooltip: true, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: 100, showOverflowTooltip: true, setHeader: true },
  { label: '操作', prop: 'operation', width: 80, slot: true }
]