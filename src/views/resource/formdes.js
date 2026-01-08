/*
 * @Descripttion:
 * @Author: hehua
 * @Date: 2024-04-29 15:07:32
 * @LastEditors: hehua
 * @LastEditTime: 2024-06-11 14:33:08
 */
import Utils from '@/utils'

export const externalBranchesTableTitle = [
  { prop: 'name', label: '网点名称', width: '140px' },
  { prop: 'parentName', label: '上级网点', render: (val) => val || '--', width: '140px' },
  { prop: 'typeCodeDesc', label: '网点类型', width: '120px', showHeader: true },
  { prop: 'contact', label: '联系人' },
  { prop: 'contactTel', label: '联系电话', width: '120px' },
  {
    prop: 'address',
    label: '详细地址',
    render: (val) => Utils.getFullAddress(val),
    width: 160,
    showOverflowTooltip: true
  },
  { prop: 'customerProviderName', label: '所属客户', render: (val) => val || '-', width: '120px' },
  { prop: 'providerName', label: '所属服务站点', render: (val) => val || '-', width: 160, showOverflowTooltip: true },
  // { prop: 'createTime', label: '创建时间', render: (val) => Utils.timeFormat(val, 'YYYY-MM-DD HH:mm'), width: '160px' },
  { prop: 'ownerUserName', label: '站点负责人', width: '120px' },
  { prop: 'operations', label: '操作', slot: true, width: 60, fixed: 'right', setHeader: true }
]
export const externalBranchesSearchTitle = [
  // { type: 'input', noLabel: true, placeholder: '请输入客户名称', prop: 'customerProviderName', maxlength: 20 },
  { type: 'slot', noLabel: true, placeholder: '请输入服务站点名称', prop: 'perviderList' }
]
