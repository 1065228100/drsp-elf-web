/*
 * @Author: JPF
 * @Date: 2024-11-20 14:30:30
 * @LastEditors: JPF
 * @LastEditTime: 2024-11-21 17:33:16
 * @Description:
 */
export const tableRules = [
  {
    label: '收款单编号',
    prop: 'receiptNo',
    width: '180px',
    showOverflowTooltip: true,
    setHeader: true,
    disabeldSetHeader: true,
    fixed: 'left',
    slot: true
  },
  { label: '收款标题', prop: 'receiptTitle', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '状态', prop: 'statusDesc', width: '180px', showOverflowTooltip: true, slot: true, setHeader: true },
  {
    label: '收款金额',
    prop: 'amountCollected',
    width: '180px',
    showOverflowTooltip: true,
    setHeader: true,
    slot: true
  },
  { label: '网点范围', prop: 'customerName', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '客户名称', prop: 'customerTenantName', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '服务站点', prop: 'providerName', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '创建人', prop: 'creatorName', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '创建时间', prop: 'createTimeDesc', width: '180px', showOverflowTooltip: true, setHeader: true },
  { label: '操作', prop: 'operation', width: '80px', showHeader: true, fixed: 'right', slot: true }
]
