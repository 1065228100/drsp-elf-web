import Utils from '@/utils'

//服务站管理 - 员工列表 - 查询表
export const personnelSearchTitle = [
  { type: 'input', noLabel: true, placeholder: '请输入姓名', prop: 'userName', maxlength: 20 }
]
//服务站管理 - 员工列表 - 列表头
export const personnelTableTitle = [
  { label: '姓名', prop: 'name' },
  { label: '手机号', prop: 'phone', width: 120 },
  { label: '所属服务站点', prop: 'providerName', width: 180 },
  { label: '权限角色', prop: 'roleNames', slot: true, width: 100 },
  { label: '实名状态', prop: 'verified', slot: true, width: 100 },
  { label: '操作', prop: 'operations', slot: true, width: 60, fixed: 'right', setHeader: true }
]

//服务站管理 - 员工信息 - 员工详情备案记录列表 - 审核状态
export const statusList = [
  { label: '待审核', data: 'READY_APPROVE' },
  { label: '审核通过', data: 'PASS' },
  { label: '审核拒绝', data: 'REJECT' }
]
//服务站管理 - 员工信息 - 员工详情备案记录列表 - 审核全状态
export const allStatusList = [...statusList, { label: '未备案', data: 'DEFAULT' }]
const formatType = {
  READY_APPROVE: '待审核',
  PASS: '审核通过',
  REJECT: '审核拒绝',
  DEFAULT: '未备案'
}
//服务站管理 - 员工信息 - 员工详情备案记录列表 - 查询表
export const personnelDetailSearchTitle = [
  { type: 'input', noLabel: true, placeholder: '请输入网点名称', prop: 'orgName' },
  { type: 'select', noLabel: true, placeholder: '请输入审核状态', prop: 'status', options: statusList }
]
//服务站管理 - 员工信息 - 员工详情备案记录列表 - 列表头
export const personnelDetailtableTitle = [
  { label: '网点名称', prop: 'orgName' },
  { label: '联系人', prop: 'contactPerson', width: 100 },
  { label: '联系电话', prop: 'contactTel', width: 120 },
  { label: '详细地址', prop: 'address', width: 130, render: (val) => (val ? val.replace(/\$/g, '') : '') },
  { label: '审核状态', prop: 'status', slot: true },
  {
    prop: 'applyTime',
    label: '申请时间',
    width: 150,
    render: (val) => (val ? Utils.timeFormat(val, 'YYYY-MM-DD HH:mm:ss') : '--')
  },
  {
    prop: 'reviewTime',
    label: '审核时间',
    width: 150,
    render: (val) => (val ? Utils.timeFormat(val, 'YYYY-MM-DD HH:mm:ss') : '--')
  }
]
