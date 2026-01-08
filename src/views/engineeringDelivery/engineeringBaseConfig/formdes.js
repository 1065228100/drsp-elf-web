//工程交付 - 基础配置 - 工程事项列表表头
export const mattersTableRules = [
  { label: '事项名称', prop: 'taskTypeName', width: 200 },
  { label: '描述', prop: 'memo', width: 280 },
  { label: '是否启用', slot: true, prop: 'enableStatus', width: 80 },
  { label: '操作', prop: 'operation', width: 80, slot: true }
]
//工程交付 - 基础配置 - 工程阶段列表表头
export const stageTableRules = [
  { label: '阶段名称', prop: 'stageName', width: 200 },
  { label: '描述', prop: 'memo', width: 280 },
  { label: '是否启用', slot: true, prop: 'enableStatus', width: 80, },
  { label: '操作', prop: 'operation', width: 80, slot: true }
]
//工程交付 - 基础配置 - 工程类型列表表头
export const typeTableRules = [
  { label: '类型名称', prop: 'typeName', width: 200 },
  { label: '工程阶段及事项', slot: true, prop: 'task', width: 140 },
  { label: '描述', prop: 'memo', width: 280 },
  { label: '是否启用', slot: true, prop: 'enableStatus', width: 80, },
  { label: '操作', prop: 'operation', width: 80, slot: true }
]