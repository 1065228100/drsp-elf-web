import { XhrMethods as xhr, XhrTypes as xht } from './enums'

export const foundation = {
  uploadFile: {
    url: '/drsp_operation/file/upload',
    method: xhr.post,
    type: xht.body
  },
  // 发票上传
  InvoiceUpload: {
    url: '/drsp_operation/ocr/invoice',
    method: xhr.post,
    type: xht.body
  },
  uploadFiles: {
    url: '/drsp_operation/file/batch/upload',
    method: xhr.post,
    type: xht.body
  },
  areaQuery: {
    url: '/drsp_operation/area/query/child',
    method: xhr.get,
    type: xht.query
  },
  dictListType: {
    url: '/drsp_elf/dict/list_with_type',
    method: xhr.get,
    type: xht.query
  },
  dictListIds: {
    url: '/drsp_elf/dict/list_with_ids',
    method: xhr.get,
    type: xht.query
  },
  sendVerifyCode: {
    url: '/drsp_operation/sms/send/verify_code',
    method: xhr.post,
    type: xht.query
  }
}

export const user = {
  login: {
    method: xhr.post,
    url: '/drsp_elf/user/login',
    type: xht.body
  },
  menu: {
    method: xhr.get,
    url: '/user/menu',
    type: xht.body
  },
  providerInfo: {
    method: xhr.post,
    url: '/drsp_elf/user/provider/info',
    type: xht.query
  },
  outsourceInfo: {
    method: xhr.post,
    url: '/drsp_elf/user/outsourcer/info',
    type: xht.query
  },
  //获取当前用户 用户信息接口
  userInfo: {
    url: '/drsp_elf/user/info',
    method: xhr.get,
    type: xht.query
  },
  //外包商注册
  outsourceRegister: {
    url: '/drsp_elf/user/outsourcer/register',
    method: xhr.post,
    type: xht.body
  },
  checkoutCode: {
    url: '/drsp_elf/user/checkout/code',
    method: xhr.post,
    type: xht.body
  },
  updatePassword: {
    url: '/drsp_elf/user/step/update/password',
    method: xhr.post,
    type: xht.body
  }
}

//order 订单模块
export const order = {
  //工单事件
  orderEvents: {
    url: '/drsp_elf/order/all_event/list',
    method: xhr.get,
    type: xht.query
  },
  //工单催单
  orderRemind: {
    url: '/drsp_elf/order/remind_with_manual',
    method: xhr.get,
    type: xht.query
  },
  // 查询绩效列表
  performanceTypeList: {
    url: '/drsp_elf/performance/type/list',
    method: xhr.post,
    type: xht.body
  },
  // 新建维修单上门费
  performanceOrderDefaultDoorFee: {
    url: '/drsp_elf/performance/order/default_door_fee',
    method: xhr.post,
    type: xht.body
  },
  // 创建绩效列表
  performanceTypeCreate: {
    url: '/drsp_elf/performance/type/create',
    method: xhr.post,
    type: xht.body
  },
  // 修改绩效列表
  performanceTypeModify: {
    url: '/drsp_elf/performance/type/modify',
    method: xhr.post,
    type: xht.body
  },
  // 删除绩效列表
  performanceTypeDelete: {
    url: '/drsp_elf/performance/type/delete',
    method: xhr.get,
    type: xht.body
  },
  // 工程师列表
  orderEngineerList: {
    url: '/drsp_elf/order/engineer/list',
    method: xhr.post,
    type: xht.body
  },
  // 工程师列表
  orderReject: {
    url: '/drsp_elf/order/reject',
    method: xhr.post,
    type: xht.body
  },
  // 工程师列表
  orderEquipmentContentInfo: {
    url: '/drsp_elf/order/equipment/content_info',
    method: xhr.get,
    type: xht.query
  },
  /************************* 绩效设定2024-9.06-2.7.1 ********************************/
  performanceProviderListAPI: {
    url: '/drsp_elf/performance/provider/list', // 服务站绩效设定-绩效列表查询
    method: xhr.post,
    type: xht.body
  },
  performanceProviderAPI: {
    url: '/drsp_elf/performance/provider', // 服务站绩效设定-详情列表
    method: xhr.get,
    type: xht.query
  },
  performanceProviderTypeModifyAPI: {
    url: '/drsp_elf/performance/provider/type/modify', // 服务站绩效设定-详情编辑
    method: xhr.post,
    type: xht.body
  },
  performanceProviderAllocationListAPI: {
    url: '/drsp_elf/performance/provider/allocation/list', // 绩效占比设定-列表查询
    method: xhr.post,
    type: xht.body
  },
  performanceProviderAllocationInitAPI: {
    url: '/drsp_elf/performance/provider/allocation/init', // 绩效占比设定-初始化
    method: xhr.post,
    type: xht.body
  },

  performanceProviderAllocationModifyAPI: {
    url: '/drsp_elf/performance/provider/allocation/modify', // 绩效占比设定-占比修改
    method: xhr.post,
    type: xht.body
  },
  performanceProviderAllocationAPI: {
    url: '/drsp_elf/performance/provider/allocation', // 绩效占比设定-占比详情
    method: xhr.get,
    type: xht.query
  },
  performanceProviderAllocationRecordAPI: {
    url: '/drsp_elf/performance/provider/allocation/operation/record', // 绩效占比设定-占比详情
    method: xhr.get,
    type: xht.query
  },
  performanceCycleInfoAPI: {
    url: '/drsp_elf/performance/cycle/info', // 绩效统计设计-获取周期信息
    method: xhr.get,
    type: xht.query
  },
  performanceCycleModifyAPI: {
    url: '/drsp_elf/performance/cycle/modify', // 绩效统计设计-修改周期信息
    method: xhr.post,
    type: xht.body
  },
  orderAddressUpdateAPI: {
    url: '/drsp_elf/order/address/update', //分页查询人员
    method: xhr.post,
    type: xht.body
  },
  // 获取交通补贴信息
  getSubsidyInfoAPI: {
    url: '/drsp_elf/performance/subsidy/info', //获取交通补贴信息
    method: xhr.post,
    type: xht.body
  }
}

export const repair = {
  orderList: {
    url: '/drsp_elf/repair/order/list',
    method: xhr.post,
    type: xht.body
  },
  repairOrderExport: {
    url: '/drsp_elf/repair/order/export',
    method: xhr.post,
    type: xht.body
  },
  orderCreate: {
    url: '/drsp_elf/repair/order/create',
    method: xhr.post,
    type: xht.body
  },
  orderDetail: {
    url: '/drsp_elf/repair/order/detail',
    method: xhr.get,
    type: xht.query
  },
  // 预览维修单PDF
  orderPreview: {
    url: '/drsp_elf/bank/repair/order/detail',
    method: xhr.get,
    type: xht.query
  },
  // 电子工单预览公用接口
  orderPreviewPublic: {
    url: '/drsp_elf/bank/order/detail',
    method: xhr.get,
    type: xht.query
  },
  orderClose: {
    url: '/drsp_elf/order/close',
    method: xhr.post,
    type: xht.body
  },
  orderDispatch: {
    url: '/drsp_elf/repair/order/dispatch',
    method: xhr.post,
    type: xht.body
  },
  orderReDispatch: {
    url: '/drsp_elf/repair/order/redispatch',
    method: xhr.post,
    type: xht.body
  },
  orderEventList: {
    url: '/drsp_elf/repair/order/event/list',
    method: xhr.get,
    type: xht.query
  },
  orderEngineers: {
    url: '/drsp_elf/repair/order/engineer',
    method: xhr.get,
    type: xht.query
  },
  orderReply: {
    url: '/drsp_elf/repair/order/reply',
    method: xhr.post,
    type: xht.query
  },
  //验收工程单
  estimateRepairOrderDetail: {
    url: '/drsp_elf/repair/order/comment',
    method: xhr.post,
    type: xht.body
  },
  // 删除绩效列表
  orderApprove: {
    url: '/drsp_elf/order/approve',
    method: xhr.post,
    type: xht.body
  }
}

export const project = {
  orderList: {
    url: '/drsp_elf/project/list',
    method: xhr.post,
    type: xht.body
  },
  orderCreate: {
    url: '/drsp_elf/project/create',
    method: xhr.post,
    type: xht.body
  },
  orderDetail: {
    url: '/drsp_elf/project/detail',
    method: xhr.get,
    type: xht.query
  },
  orderAudit: {
    url: '/drsp_elf/project/audit',
    method: xhr.post,
    type: xht.query
  },
  orderPublish: {
    url: '/drsp_elf/project/publish',
    method: xhr.post,
    type: xht.body
  },
  materialList: {
    url: '/drsp_elf/project/material/list',
    method: xhr.get,
    type: xht.query
  },
  //项目材料
  applyMaterial: {
    url: '/drsp_elf/project/apply_material',
    method: xhr.post,
    type: xht.body
  },
  // 工程单费用 变更列表（详情页使用）
  costGroup: {
    url: '/drsp_elf/project/cost/list_with_group',
    method: xhr.get,
    type: xht.query
  },
  //工程单费用apply
  costApply: {
    url: '/drsp_elf/project/cost/apply',
    method: xhr.post,
    type: xht.body
  },
  //费用变更审核 列表
  costList: {
    url: '/drsp_elf/project/cost/list',
    method: xhr.post,
    type: xht.body
  },
  costAudit: {
    url: '/drsp_elf/project/cost/audit',
    method: xhr.post,
    type: xht.query
  },
  feeStat: {
    url: '/drsp_elf/project/fee_stat',
    method: xhr.get,
    type: xht.query
  },
  projectEvents: {
    url: '/drsp_elf/order/all_event/list',
    method: xhr.get,
    type: xht.query
  },
  //订单跟进
  projectFollow: {
    url: '/drsp_elf/order/follow_log/list',
    method: xhr.get,
    type: xht.query
  },
  //获取工单需求
  projectRequirement: {
    url: '/drsp_elf/project/requirement',
    method: xhr.get,
    type: xht.query
  },
  //外包商竞标列表
  projectBidList: {
    url: '/drsp_elf/project/bid/list',
    method: xhr.get,
    type: xht.query
  },
  //派单给外包商
  dispatchOutsourcer: {
    url: '/drsp_elf/project/select_outsourcer',
    method: xhr.post,
    type: xht.query
  },
  //改派
  reDispatchOutsourcer: {
    url: '/drsp_elf/project/reselect_outsourcer',
    method: xhr.post,
    type: xht.query
  },
  //初审
  auditFirst: {
    url: '/drsp_elf/project/first_audit',
    method: xhr.post,
    type: xht.body
  },
  //终审
  finalAudit: {
    url: '/drsp_elf/project/final_audit',
    method: xhr.post,
    type: xht.query
  },
  //费用统计
  projectFeeStat: {
    url: '/drsp_elf/project/fee_stat',
    method: xhr.get,
    type: xht.query
  }
}

export const engineering = {
  //费用统计
  engineeringTaskTypePage: {
    url: '/drsp_elf/engineering/task/type/page',
    method: xhr.post,
    type: xht.body
  },
  // engineeringTaskTypePage: {
  //   url: '/drsp_elf/engineering/task/type/page',
  //   method: xhr.post,
  //   type: xht.body
  // },
  engineeringTaskTypeCreate: {
    url: '/drsp_elf/engineering/task/type/create',
    method: xhr.post,
    type: xht.body
  },
  engineeringTaskTypeDelete: {
    url: '/drsp_elf/engineering/task/type/delete',
    method: xhr.get,
    type: xht.query
  },
  engineeringTaskTypeDeleteBatch: {
    url: '/drsp_elf/engineering/task/type/delete/batch',
    method: xhr.get,
    type: xht.query
  },
  engineeringTaskTypeModify: {
    url: '/drsp_elf/engineering/task/type/modify',
    method: xhr.post,
    type: xht.body
  },
  engineeringProjectPage: {
    url: '/drsp_elf/engineering/project/page',
    method: xhr.post,
    type: xht.body
  },
  engineeringProjectCreate: {
    url: '/drsp_elf/engineering/project/create',
    method: xhr.post,
    type: xht.body
  },
  // 删除工程项目
  engineeringProjectRemove: {
    url: '/drsp_elf/engineering/project/remove',
    method: xhr.post,
    type: xht.query
  },
  // 修改工程项目
  engineeringProjectModify: {
    url: '/drsp_elf/engineering/project/modify',
    method: xhr.post,
    type: xht.body
  },
  // 工程完成详情
  engineeringProjectFinishInfo: {
    url: '/drsp_elf/engineering/project/finish_info',
    method: xhr.get,
    type: xht.query
  },
  // 修改工程项目
  engineeringProjectDetail: {
    url: '/drsp_elf/engineering/project/detail',
    method: xhr.get,
    type: xht.query
  },
  engineeringProjectClose: {
    url: '/drsp_elf/engineering/project/close',
    method: xhr.post,
    type: xht.body
  },
  engineeringProjectApprove: {
    url: '/drsp_elf/engineering/project/approve',
    method: xhr.post,
    type: xht.body
  },
  engineeringOrderDetail: {
    url: '/drsp_elf/engineering/order/detail',
    method: xhr.get,
    type: xht.query
  }
}

export const projectFlow = {
  changeFeeList: {
    url: '/project_flow/change_fee_list',
    method: xhr.post,
    type: xht.body
  },
  audit: {
    url: '/project_flow/audit',
    method: xhr.post,
    type: xht.body
  }
}

export const inspection = {
  maintainList: {
    url: '/drsp_elf/maintain/list',
    method: xhr.post,
    type: xht.body
  },
  inspectOrderPage: {
    url: '/drsp_elf/inspect/order/page',
    method: xhr.post,
    type: xht.body
  },
  inspectOrderDetailBase: {
    url: '/drsp_elf/inspect/order/detail/base',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderDetailInfo: {
    url: '/drsp_elf/inspect/order/detail/info',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderDetailTemplate: {
    url: '/drsp_elf/inspect/order/detail/template',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderDetailProgressTotal: {
    url: '/drsp_elf/inspect/order/detail/progress/total',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderDetailProgressList: {
    url: '/drsp_elf/inspect/order/detail/progress/list',
    method: xhr.post,
    type: xht.body
  },
  inspectProgressCheckList: {
    url: '/drsp_elf/inspect/order/detail/progress/check_list',
    method: xhr.get,
    type: xht.query
  },
  inspectProgressComment: {
    url: '/drsp_elf/inspect/order/detail/progress/comment',
    method: xhr.get,
    type: xht.query
  },
  getChildCustomerInfo: {
    url: '/drsp_elf/maintain/detail',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderCreate: {
    url: '/drsp_elf/inspect/order/create',
    method: xhr.post,
    type: xht.body
  },
  inspectOrderDispatch: {
    url: '/drsp_elf/inspect/order/dispatch',
    method: xhr.post,
    type: xht.body
  },
  inspectOrderClose: {
    url: '/drsp_elf/order/close',
    method: xhr.post,
    type: xht.body
  },
  // 巡检单详情
  inspectOrderChildPerformance: {
    url: '/drsp_elf/inspect/order/child/performance',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderEngineerList: {
    url: '/drsp_elf/inspect/order/engineer/list',
    method: xhr.get,
    type: xht.query
  },
  inspectOrderChildClose: {
    url: '/drsp_elf/order/close',
    method: xhr.post,
    type: xht.body
  }
}

export const warning = {
  orderList: {
    url: '/drsp_elf/smart_maintenance/fault_warning/page',
    method: xhr.post,
    type: xht.body
  },
  faultTypeList: {
    url: '/drsp_elf/smart_maintenance/fault_type',
    method: xhr.get
  },
  faultStatusList: {
    url: '/drsp_elf/smart_maintenance/fault_status',
    method: xhr.get
  },
  noHandleNum: {
    url: '/drsp_elf/smart_maintenance/no_handle/num',
    method: xhr.get
  },
  handleWarning: {
    url: '/drsp_elf/smart_maintenance/fault_warning/handle',
    method: xhr.post,
    type: xht.body
  },
  getProviders: {
    url: '/drsp_elf/provider/child_tree',
    method: xhr.get
  },
  getRecommendEngineer: {
    url: '/drsp_elf/engineer/recommend',
    method: xhr.get
  }
}

export const system = {
  roleList: {
    url: '/system/role_list',
    method: xhr.get,
    type: xht.query
  },
  personnelList: {
    url: '/system/personnel_list',
    method: xhr.get,
    type: xht.query
  },
  stationList: {
    url: '/system/station_list',
    method: xhr.get,
    type: xht.query
  }
}

export const resource = {
  stationEngineer: {
    url: '/resource/engineer',
    method: xhr.get,
    type: xht.query
  },
  bankClient: {
    url: '/resource/bankClient',
    method: xhr.get,
    type: xht.query
  },
  clientContact: {
    url: '/resource/clientContact',
    method: xhr.get,
    type: xht.query
  },
  personOutsourcesList: {
    url: '/resource/personOutsourceList',
    method: xhr.get,
    type: xht.query
  },
  clientOutsourcesList: {
    url: '/resource/clientOutsourceList',
    method: xhr.get,
    type: xht.query
  },
  clientStaffs: {
    url: '/resource/clientStaffs',
    method: xhr.get,
    type: xht.query
  }
}

export const org = {
  orgStations: {
    url: '/org/orgStations',
    method: xhr.get,
    type: xht.query
  },
  clientStations: {
    url: '/org/clientStations',
    method: xhr.get,
    type: xht.query
  }
}

export const contract = {
  contractList: {
    url: '/drsp_elf/contract/page',
    method: xhr.post,
    type: xht.body
  },
  //保存合同信息
  contractSave: {
    url: '/drsp_elf/contract/save',
    method: xhr.post,
    type: xht.body
  },
  contractDetail: {
    url: '/drsp_elf/contract/detail',
    method: xhr.get,
    type: xht.query
  }
}

export const customer = {
  customerListByQuarter: {
    url: '/drsp_elf/maintain/plan/customer/list_with_quarter',
    method: xhr.post,
    type: xht.query
  },
  customerTree: {
    url: '/drsp_elf/customer/tree',
    method: xhr.get,
    type: xht.query
  },
  customerCurrentTree: {
    url: '/drsp_elf/customer/list_with_provider',
    method: xhr.get,
    type: xht.query
  },
  queryChildClientsById: {
    url: '/drsp_elf/customer/child_with_self',
    method: xhr.get,
    type: xht.query
  },

  queryCustomerContacts: {
    url: '/drsp_elf/customer/contact/list',
    method: xhr.post,
    type: xht.query
  },

  customerDetail: {
    url: '/drsp_elf/customer/detail',
    method: xhr.get,
    type: xht.query
  },
  customerCreateAndEdit: {
    method: xhr.post,
    type: xht.body
  },
  deleteCustomerItem: {
    url: '/drsp_elf/customer/contact/delete',
    method: xhr.get,
    type: xht.query
  },
  customerList: {
    url: '/drsp_elf//customer/contact/list',
    method: xhr.get,
    type: xht.query
  },
  queryEmployeesByClientId: {
    url: '/drsp_elf/provider/employee',
    method: xhr.get,
    type: xht.query
  },
  clientUpdate: {
    url: '/drsp_elf/customer/update',
    method: xhr.post,
    type: xht.body
  },
  clientAdd: {
    url: '/drsp_elf/customer/add',
    method: xhr.post,
    type: xht.body
  },
  clientDelete: {
    url: '/drsp_elf/customer/remove',
    method: xhr.post,
    type: xht.query
  },
  customerContactUpdate: {
    url: '/drsp_elf/customer/contact/update',
    method: xhr.post,
    type: xht.query
  },
  customerContactAdd: {
    url: '/drsp_elf/customer/contact/add',
    method: xhr.post,
    type: xht.query
  },
  customerContactDelete: {
    url: '/drsp_elf/customer/contact/delete',
    method: xhr.post,
    type: xht.query
  },
  customerDetailWithMac: {
    url: '/drsp_elf/customer/detail_with_mac',
    method: xhr.get,
    type: xht.query
  },
  //从银行库里选择 客户
  bankChildrenList: {
    url: '/drsp_elf/customer/bank/children',
    method: xhr.get,
    type: xht.query
  },
  backChildrenWithParent: {
    url: '/drsp_elf/customer/bank/children_with_pid',
    method: xhr.get,
    type: xht.query
  },
  bankCustomerDetail: {
    url: '/drsp_elf/customer/bank/detail',
    method: xhr.get,
    type: xht.query
  },
  customerTreeWithProvider: {
    url: '/drsp_elf/customer/list_with_provider',
    method: xhr.get,
    type: xht.query
  },
  customerListById: {
    url: '/drsp_elf/maintain/provider/list',
    method: xhr.get,
    type: xht.query
  },
  customerTreeList: {
    url: '/drsp_elf/maintain/customer/tree',
    method: xhr.get,
    type: xht.query
  }
}

export const provider = {
  createPlan: {
    url: '/drsp_elf/maintain/plan/execute',
    method: xhr.post,
    type: xht.body
  },
  providerPlanDelete: {
    url: '/drsp_elf/maintain/provider/remove',
    method: xhr.post,
    type: xht.body
  },
  providerPlanAdd: {
    url: '/drsp_elf/maintain/provider/create',
    method: xhr.post,
    type: xht.body
  },
  providerList: {
    url: '/drsp_elf/provider/list',
    method: xhr.get,
    type: xht.query
  },
  providerTree: {
    url: '/drsp_elf/provider/child_tree',
    method: xhr.get,
    type: xht.query
  },
  providerAllTree: {
    url: '/drsp_elf/provider/tree',
    method: xhr.get,
    type: xht.query
  },
  //系统下 员工列表  网点员工列表
  employeeList: {
    url: '/drsp_elf/provider/employee',
    method: xhr.get,
    type: xht.query
  },
  //系统上级员工列表，选来做管理员
  employeeParentList: {
    url: '/drsp_elf/provider/employee/parent',
    method: xhr.get,
    type: xhr.query
  },
  employeeAdd: {
    url: '/drsp_elf/provider/add/employee',
    method: xhr.post,
    type: xht.body
  },
  employeeUpdate: {
    url: '/drsp_elf/provider/update/employee',
    method: xhr.post,
    type: xht.body
  },
  //  接口已删除 （现在使用文件是废弃文件，从子应用里面的，后来迁移出到外壳）
  providerChildList: {
    url: '/drsp_elf/provider/child',
    method: xhr.get,
    type: xht.query
  },
  providerAdd: {
    url: '/drsp_elf/provider/add',
    method: xhr.post,
    type: xht.body
  },
  providerUpdate: {
    url: '/drsp_elf/provider/update',
    method: xhr.post,
    type: xht.body
  },
  //删除网点
  providerDelete: {
    url: '/drsp_elf/provider/delete',
    method: xhr.post,
    type: xht.query
  },
  //服务商详情信息
  providerDetail: {
    url: '/drsp_elf/provider/detail',
    method: xhr.get,
    type: xht.query
  },
  //服务商更新logo
  providerUpdateLogo: {
    url: '/drsp_elf/provider/update_logo',
    method: xhr.post,
    type: xht.query
  },
  //服务商修改商户信息
  providerUpdateService: {
    url: '/drsp_elf/provider/update/service',
    method: xhr.post,
    type: xht.body
  },
  providerEmployeeDelete: {
    url: '/drsp_elf/provider/delete/employee',
    method: xhr.post,
    type: xht.query
  }
}

export const permission = {
  //没有分页 用于下拉选择
  roleListOrg: {
    url: '/platform/role/list/org',
    method: xhr.post,
    type: xht.query
  },
  //携带分页
  roleList: {
    url: '/platform/role/list',
    method: xhr.post,
    type: xht.body
  },
  menuTree: {
    url: '/platform/menu/user/tree',
    method: xhr.get,
    type: xht.query
  },
  userModuleAccessInfo: {
    url: '/drsp_operation/user/module/access/info',
    method: xhr.get,
    type: xht.query
  }
}

export const outsource = {
  //企业外包商列表
  enterpriseOutsourceList: {
    url: '/drsp_elf/outsourcer/enterprise/page',
    method: xhr.post,
    type: xht.body
  },
  //个人外包商列表
  personnelOutsourceList: {
    url: '/drsp_elf/outsourcer/person/page',
    method: xhr.post,
    type: xht.body
  },
  //新增编辑个人外包商
  personnelOutsourceSave: {
    url: '/drsp_elf/outsourcer/person/save',
    method: xhr.post,
    type: xht.body
  },
  //新增编辑企业外包商
  enterpriseOutsourceSave: {
    url: '/drsp_elf/outsourcer/enterprise/save',
    method: xhr.post,
    type: xht.body
  },
  //获取企业外包商详情
  enterpriseOutsourceDetail: {
    url: '/drsp_elf/outsourcer/enterprise/detail',
    method: xhr.get,
    type: xht.query
  },
  //个人外包商想抢
  personnelOutsourceDetail: {
    url: '/drsp_elf/outsourcer/person/detail',
    method: xhr.get,
    type: xht.query
  },
  //审核外包商
  outsourceAudit: {
    url: '/drsp_elf/outsourcer/check',
    method: xhr.post,
    type: xht.query
  },
  //外包商下员工列表
  outsourceEmployeeList: {
    url: '/drsp_elf/outsourcer/employee/page',
    method: xhr.post,
    type: xht.body
  },
  //编辑保存员工
  outsourceEmployeeSave: {
    url: '/drsp_elf/outsourcer/employee/save',
    method: xhr.post,
    type: xht.body
  },
  //员工详情
  employeeDetail: {
    url: '/drsp_elf/outsourcer/employee/detail',
    method: xhr.get,
    type: xht.query
  },
  //外包商人员审核
  employeeAudit: {
    url: '/drsp_elf/outsourcer/employee/check',
    method: xhr.post,
    type: xht.query
  },
  batchEmployeeAdd: {
    url: '/drsp_elf/outsourcer/employee/import',
    method: xhr.post,
    type: xht.body
  },
  //外包商列表 不分页下拉选择用
  outsourceList: {
    url: '/drsp_elf/outsourcer/list',
    method: xhr.get,
    type: xht.query
  }
}

//工程师模块相关接口
export const engineer = {
  engineerList: {
    url: '/drsp_elf/engineer/list',
    method: xhr.post,
    type: xht.body
  },
  //添加工程师
  engineerAdd: {
    url: '/drsp_elf/engineer/add',
    method: xhr.post,
    type: xht.query
  },
  //编辑工程师
  engineerEdit: {
    url: '/drsp_elf/engineer/update',
    method: xhr.get,
    type: xht.query
  },
  batchEngineerAdd: {
    url: '/drsp_elf/engineer/add/batch',
    method: xhr.post,
    type: xht.body
  },
  engineerDelete: {
    url: '/drsp_elf/engineer/remove',
    method: xhr.post,
    type: xht.body
  },
  //获取推荐工程师
  engineerRecommend: {
    url: '/drsp_elf/engineer/recommend',
    method: xhr.get,
    type: xht.query
  },
  //工程师详情
  engineerDetail: {
    url: '/drsp_elf/engineer/detail',
    method: xhr.get,
    type: xht.query
  }
}

export const process = {
  listGroup: {
    url: '/drsp_elf/process/project/list_with_group',
    method: xhr.get,
    type: xht.query
  },
  projectAdd: {
    url: '/drsp_elf/process/project/add',
    method: xhr.post,
    type: xht.body
  },
  projectSwitch: {
    url: '/drsp_elf/process/project/switch',
    method: xhr.get,
    type: xht.query
  },
  projectDelete: {
    url: '/drsp_elf/process/project/delete',
    method: xhr.get,
    type: xht.query
  },
  maintainPage: {
    url: '/drsp_elf/maintain/page',
    method: xhr.post,
    type: xht.body
  },
  maintainTemplatePage: {
    url: '/drsp_elf/maintain/template/page',
    method: xhr.post,
    type: xht.body
  },
  maintainTemplateList: {
    url: '/drsp_elf/maintain/template/list',
    method: xhr.get,
    type: xht.body
  },
  maintainRelation: {
    url: '/drsp_elf/maintain/relation',
    method: xhr.post,
    type: xht.query
  },
  maintainRemove: {
    url: '/drsp_elf/maintain/remove',
    method: xhr.post,
    type: xht.body
  },
  maintainCreate: {
    url: '/drsp_elf/maintain/create',
    method: xhr.post,
    type: xht.body
  },
  maintainTemplateRemove: {
    url: '/drsp_elf/maintain/template/remove',
    method: xhr.post,
    type: xht.query
  },
  maintainTemplateCopy: {
    url: '/drsp_elf/maintain/template/all/copy',
    method: xhr.post,
    type: xht.query
  },
  maintainTemplateModify: {
    url: '/drsp_elf/maintain/template/modify',
    method: xhr.post,
    type: xht.body
  },
  maintianTemplateContentCreate: {
    url: '/drsp_elf/maintain/template/device_type/content/create',
    method: xhr.post,
    type: xht.body
  },
  maintainDeviceType: {
    url: '/drsp_elf/maintain/template/device_type/page',
    method: xhr.get,
    type: xht.query
  },
  maintainDeviceContent: {
    url: '/drsp_elf/maintain/template/device_type/content/page',
    method: xhr.post,
    type: xht.body
  },
  maintainTemplateContentRemove: {
    url: '/drsp_elf/maintain/template/device_type/content/remove',
    method: xhr.post,
    type: xht.query
  },
  maintainEdit: {
    url: '/drsp_elf/maintain/modify',
    method: xhr.post,
    type: xht.body
  },
  maintainTemplateCreate: {
    url: '/drsp_elf/maintain/template/create',
    method: xhr.post,
    type: xht.body
  },
  maintainDeviceTypeCreate: {
    url: '/drsp_elf/maintain/template/device_type/create',
    method: xhr.post,
    type: xht.body
  },
  //维保编辑设备名称
  maintainDeviceEdit: {
    url: '/drsp_elf/maintain/template/device_type/modify',
    method: xhr.post,
    type: xht.body
  },
  //维保编辑巡检内容
  maintainContentEdit: {
    url: '/drsp_elf/maintain/template/device_type/content/modify',
    method: xhr.post,
    type: xht.body
  },
  maintainGetListById: {
    url: '/drsp_elf/maintain/provider/list',
    method: xhr.get,
    type: xht.query
  },
  //维保编辑巡检内容
  maintainPlanPage: {
    url: '/drsp_elf/maintain/plan/page',
    method: xhr.post,
    type: xht.body
  },
  //查询维保计划列表
  maintainPlanList: {
    url: '/drsp_elf/maintain/plan/list',
    method: xhr.post,
    type: xht.body
  },
  //维保编辑巡检内容
  maintainPlanRemove: {
    url: '/drsp_elf/maintain/plan/remove',
    method: xhr.post,
    type: xht.body
  },
  //维保编辑巡检内容
  maintainPlanTemplateModify: {
    url: '/drsp_elf/maintain/plan/template/modify',
    method: xhr.get,
    type: xht.query
  }
}

export const device = {
  //根据类型查询设备或者故障类型信息
  deviceFaultList: {
    url: '/drsp_operation/device_fault/list_with_type',
    method: xhr.get,
    type: xht.query
  }
}

export const matter = {
  // 查询事项类型分页
  matterTypePage: {
    url: '/drsp_elf/matter/type/page',
    method: xhr.post,
    type: xht.body
  },
  // 查询事项类型分页
  matterTypeCreate: {
    url: '/drsp_elf/matter/type/create',
    method: xhr.post,
    type: xht.body
  },
  // 删除事项类型
  matterTypeDelete: {
    url: '/drsp_elf/matter/type/delete',
    method: xhr.get,
    type: xht.query
  },
  // 修改事项类型
  matterTypeModify: {
    url: '/drsp_elf/matter/type/modify',
    method: xhr.post,
    type: xht.body
  },
  // 批量删除事项类型
  matterTypeDeleteBatch: {
    url: '/drsp_elf/matter/type/delete/batch',
    method: xhr.get,
    type: xht.query
  },
  // 批量删除事项类型
  matterOrderCreate: {
    url: '/drsp_elf/matter/order/create',
    method: xhr.post,
    type: xht.body
  },
  // 事项单相关接口
  matterTypeList: {
    url: '/drsp_elf/matter/type/list',
    method: xhr.get,
    type: xht.query
  },
  // 查询事项单分页列表
  matterOrderPage: {
    url: '/drsp_elf/matter/order/page',
    method: xhr.post,
    type: xht.body
  },
  // 获取事项单详情
  matterOrderDetail: {
    url: '/drsp_elf/matter/order/detail',
    method: xhr.get,
    type: xht.query
  },
  // 获取事项单信息
  matterOrderInfo: {
    url: '/drsp_elf/matter/order/info',
    method: xhr.get,
    type: xht.query
  },
  // 关闭工单
  matterOrderClose: {
    url: '/drsp_elf/order/close',
    method: xhr.post,
    type: xht.body
  },
  // 派单
  matterOrderDispatch: {
    url: '/drsp_elf/matter/order/dispatch',
    method: xhr.post,
    type: xht.body
  },
  // 改派单
  matterOrderRedispatch: {
    url: '/drsp_elf/matter/order/redispatch',
    method: xhr.post,
    type: xht.body
  },
  // 验收单
  matterOrderComment: {
    url: '/drsp_elf/matter/order/comment',
    method: xhr.post,
    type: xht.body
  },
  // 验收巡检单
  inspectOrderComment: {
    url: '/drsp_elf/inspect/order/comment',
    method: xhr.post,
    type: xht.body
  },
  // 事项类型启用状态切换
  matterypeSwitch: {
    url: '/drsp_elf/matter/type/switch',
    method: xhr.post,
    type: xht.body
  }
}

export const informatization = {
  informatizationProjectPage: {
    url: '/drsp_elf/informatization/project/page',
    method: xhr.post,
    type: xht.body
  },
  informatizationEquipmentPage: {
    url: '/drsp_elf/informatization/equipment/page',
    method: xhr.post,
    type: xht.body
  }
}
/********************数据统计 ****************************/
export const dataCockpit = {
  // /order/stat/customer/order/trend
  customerRankingListAPI: {
    // url: '/drsp_elf/order/stat/customer/trend', //客户工单排行榜
    url: '/drsp_elf/order/stat/customer/rank', //客户工单排行榜
    method: xhr.post,
    type: xht.body
  },
  orderCustomerTrendAPI: {
    url: '/drsp_elf/order/stat/customer/order/trend', //客户工单趋势统计
    method: xhr.post,
    type: xht.body
  },
  allCustomerOrderListAPI: {
    url: '/drsp_elf/order/stat/busyness/customer', //客户工单趋势统计
    method: xhr.post,
    type: xht.body
  },
  orderFinishStatisticsAPI: {
    url: '/drsp_elf/order/stat/finish', //客户工单完工统计
    method: xhr.post,
    type: xht.body
  },
  equipmentRepairOverviewAPI: {
    url: '/drsp_elf/order/stat/equipment/repair/overview', //设备维修数据总览统计
    method: xhr.post,
    type: xht.body
  },
  equipmentRepairListAPI: {
    url: '/drsp_elf/order/stat/equipment/repair/list', //设备维修数据统计列表
    method: xhr.post,
    type: xht.body
  },
  qualityEvaluateFrequencyAPI: {
    url: '/drsp_elf/order/stat/quality/evaluate/frequency', //服务质量验收次数统计
    method: xhr.post,
    type: xht.body
  },
  qualityEvaluateKeywordAPI: {
    url: '/drsp_elf/order/stat/quality/evaluate/keyword', //服务质量验收次数统计
    method: xhr.post,
    type: xht.body
  },
  timeoutOverviewAPI: {
    url: '/drsp_elf/order/stat/timeout/overview', //超时统计总览
    method: xhr.post,
    type: xht.body
  },
  providerRatioAPI: {
    url: '/drsp_elf/order/stat/timeout/provider/ratio', //服务商超时次数统计（柱状图）
    method: xhr.post,
    type: xht.body
  },
  providerFreqAPI: {
    url: '/drsp_elf/order/stat/timeout/provider/freq', //服务商超时次数统计 (柱状图)
    method: xhr.post,
    type: xht.body
  },
  providerOverviewAPI: {
    url: '/drsp_elf/order/stat/provider/overview', //服务商统计-统计总览
    method: xhr.post,
    type: xht.body
  },
  providerOrderTrendAPI: {
    url: '/drsp_elf/order/stat/provider/order/trend', //服务商工单趋势
    method: xhr.post,
    type: xht.body
  },
  providerOrderRatioAPI: {
    url: '/drsp_elf/order/stat/provider/order/ratio', //服务商工单占比
    method: xhr.post,
    type: xht.body
  },
  qualityEvaluateExponentAPI: {
    url: '/drsp_elf/order/stat/quality/evaluate/exponent', //服务质量验收指数统计
    method: xhr.post,
    type: xht.body
  },
  listWithTenantAPI: {
    url: '/drsp_elf/external_service_provider/list_with_tenant', //查询租户服务商
    method: xhr.get,
    type: xht.query
  },
  employeeOrgTreeAPI: {
    url: '/drsp_operation/org/all/children/tree', //分页查询人员
    method: xhr.get,
    type: xht.query
  }
}
