/*
 * @Author: JPF 1065228100@qq.com
 * @Date: 2024-07-01 17:56:35
 * @LastEditors: JPF
 * @LastEditTime: 2024-11-20 14:33:58
 * @FilePath: \elf-saas-service-web\src\config\componentList.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
//项目里面所有的页面组件的绝对地址
export default {
  Layout: 'layout/Layout',
  LayoutNoBread: 'layout/LayoutNoBread',
  EmptyPage: 'common/emptyPage',
  //订单模块一些页面
  ProjectOrder: 'order/projectOrder',
  ProjectOrderDetail: 'order/projectOrderDetail',
  EngineeringOrder: 'order/engineering/index', //工程单新
  EngineeringOrderDetail: 'order/engineering/detail',
  RepairOrder: 'order/repair/index',
  WarningOrder: 'order/warningOrder',
  RepairDetail: 'order/repair/repairOrderDetail',
  RepairOrderPreviewDetail: 'order/repair/orderPreviewDetail',
  ItemOrder: 'order/itemOrder',
  ItemOrderDetail: 'order/itemOrderDetail',
  OrderCreate: 'order/orderCreate',
  RepairCreate: 'order/repairCreate',
  RepairAudit: 'order/repair/repairAudit/index',
  RepairRevise: 'order/repair/repairRevise/index',
  ProjectCreate: 'order/projectCreate',
  InspectionCreate: 'order/inspectionCreate',
  ItemCreate: 'order/itemCreate',
  EngineeringCreate: 'order/engineering/create',

  ChangeFeeAudit: 'projectAudit/changeFeeAudit',
  Role: 'system/role',
  Enterprise: 'system/enterprise',
  // TODO
  ItemTypeManage: 'system/itemTypeManage/index',
  ConfigManage: 'system/configManage/index',
  /****2024-09-03 *****/
  ServicePerformance: 'system/configManage/servicePerformance', // 服务站绩效设定
  ServiceSetting: 'system/configManage/serviceSetting', // 服务站绩效设定页
  PerformanceRatio: 'system/configManage/performanceRatio', // 绩效占比设定页
  PerformanceRatioDetail: 'system/configManage/performanceRatioDetail', // 绩效占比设定详情页
  StatisticalSettings: 'system/configManage/statisticalSettings', // 统计设定
  ProviderSubsidy: 'transportationAllowance/providerSubsidy', // 供应商补贴
  EngineerSubsidy: 'transportationAllowance/engineerSubsidy', // 供应商补贴
  /****2024-09-03 *****/
  ProjectTypeManage: 'system/projectTypeManage/index',
  Engineer: 'resource/engineer',
  ResourceClient: 'resource/client',
  ClientContact: 'resource/clientContact',
  OutsourceRecord: 'resource/outsourceRecord',
  EmployeeList: 'resource/employeeList',
  EmployeeAddEdit: 'resource/employeeAddEdit',
  PersonOutsourceAddEdit: 'resource/personOutsourceAddEdit',
  ClientOutsourceAddEdit: 'resource/clientOutsourceAddEdit',
  ClientOutsourceDetail: 'resource/clientOutsourceDetail',
  PersonnelOutsourceDetail: 'resource/personnelOutsourceDetail',

  ContractList: 'contract/contractList',
  ContractCreate: 'contract/contractCreate',
  ContractDetail: 'contract/contractDetail',
  ProjectProcess: 'process/projectProcess',
  ProjectSOP: 'process/projectSOP',

  ProviderArchiveList: 'archive/providerArchiveList',
  EngineerArchiveList: 'archive/engineerArchiveList',
  EngineerApproveList: 'archive/engineerApproveList',
  EngineerDetail: 'resource/engineerDetail',

  ///************项目管理************
  //项目管理-工程项目
  EngineeringProjectManage: 'engineeringSetting/engineeringProjectManage/index',
  EngineeringProjectCreate: 'engineeringSetting/engineeringProjectManage/engineeringCreate',
  EngineeringProjectDetail: 'engineeringSetting/engineeringProjectManage/engineeringDetail',
  EngineeringAudit: 'engineeringSetting/engineeringProjectManage/auditDialog/index',
  EngineeringApprove: 'engineeringSetting/engineeringProjectManage/auditDialog/index',

  //项目管理-巡检项目
  MonitorProcess: 'engineeringSetting/monitorProcess/monitorProcess',
  MonitorDetail: 'engineeringSetting/monitorProcess/monitorDetail',
  MonitorTaskDetail: 'engineeringSetting/monitorProcess/monitorTaskDetail',
  MonitorTemplate: 'engineeringSetting/monitorProcess/monitorTemplate',
  ServicePlanManage: 'engineeringSetting/monitorProcess/servicePlanManage',
  MonitorContentSetting: 'engineeringSetting/monitorProcess/monitorContentSetting',

  // 统计分析
  WorkOrder: 'analyse/workOrder/index',
  Performancesta: 'analyse/performancesta/index',
  EngineerPerformance: 'analyse/engineerPerformance/index',
  ServiceStationPerformance: 'analyse/cyclePerformance/serviceStationPerformance',
  EngineerCycle: 'analyse/cyclePerformance/engineerCycle',
  CycleRecord: 'analyse/cyclePerformance/cycleRecord',
  OperationRepairOrder: 'maintenanceServices/operationRepairOrderList/index',
  OperationRepairCreate: 'maintenanceServices/operationRepairOrderCreate/index',
  OperationRepairOrderDetail: 'maintenanceServices/operationRepairOrderDetail/index',
  OrderPreviewDetail: 'maintenanceServices/operationRepairOrderDetail/orderPreviewDetail', // 运维服务-订单预览详情

  ToDoOrder: 'maintenanceServices/toDoOrderList/index',
  ToDoOrderDetail: 'maintenanceServices/toDoOrderDetail/index',
  ServiceProviderList: 'baseInfo/serviceProviderList/index',
  ServiceProviderDetail: 'baseInfo/serviceProviderList/detail',
  AreaPersonBusy: 'analyse/workOrder/areaPersonBusy',
  AreaBusy: 'analyse/workOrder/areaBusy',
  AllPersonBusy: 'analyse/workOrder/allPersonBusy',
  QutletsOrder: 'analyse/workOrder/qutletsOrder',

  //系统设置
  Equipment: 'system/equipment/index', //系统设置-设备类型管理
  ProductList: 'system/productList/index', //系统设置-设备列表管理
  Timeliness: 'system/timeliness/index', //系统设置-时效设置
  //备案管理
  FilingApply: 'filingManage/filingApply/index',
  // 运维服务-参数设置
  MyOperationRepairOrder: 'maintenanceServices/myOperationRepairOrder/index',
  ParamConfig: 'baseInfo/paramConfig/index',
  ServiceScenarios: 'baseInfo/serviceScenarios/index', // 2.8.1 -服务场景
  SceneContent: 'baseInfo/serviceScenarios/sceneContent/index', // 2.8.1 -服务场景-内容设置

  //智能工单
  ExternalBranches: 'resource/externalBranches', //智能工单-网点管理-外部网点
  BankClientList: 'resource/bankClientList', //智能工单-网点管理-本地客户
  Personnel: 'system/personnel', //智能工单-服务站管理-员工列表
  PersonnelDetail: 'system/personnelDetail', //智能工单-服务站管理-员工信息
  CustomeList: 'cleverWorkOrder/baseInfo/customeList/index',
  CustomerInfo: 'cleverWorkOrder/baseInfo/customerInfo/index',
  ServiceStation: 'system/serviceStation',

  //drsp-巡检工单 2024-6-11新增
  InspectionProjects: 'inspectionOrder/inspectionProjects/index', //巡检工单 - 巡检项目
  AddInspectionProject: 'inspectionOrder/inspectionProjects/addInspectionProject', //新增巡检项目
  InspectionProjectsDetail: 'inspectionOrder/inspectionProjects/inspectionProjectsDetail', //巡检项目详情

  InspectionTasks: 'inspectionOrder/inspectionTasks/index', //巡检工单 - 巡检任务
  AddInspectionTask: 'inspectionOrder/inspectionTasks/addInspectionTask', //新增巡检任务
  InspectionTaskDetail: 'inspectionOrder/inspectionTasks/inspectionTaskDetail', //巡检任务详情

  InspectionOrder: 'inspectionOrder/inspectionOrder/index', //巡检工单 - 巡检单
  AddInspectionOrder: 'inspectionOrder/inspectionOrder/addInspectionOrder', //新增巡检单
  InspectionOrderDetail: 'inspectionOrder/inspectionOrder/inspectionOrderDetail', //巡检单详情
  InspectionAudit: 'inspectionOrder/inspectionOrder/inspectionAudit/index', //巡检单 - 审核工单
  InspectionRevise: 'inspectionOrder/inspectionOrder/inspectionRevise/index', //巡检单 - 工单修订
  InspectionTemplate: 'inspectionOrder/inspectionTemplate/index', //巡检工单 - 巡检模板
  InspectionTemplateContent: 'inspectionOrder/inspectionTemplate/inspectionTemplateContent', //巡检工单 - 巡检模板内容

  //drsp-工程交付 2024-07-04新增
  //工程交付 - 全部工单
  EngineeringOrder: 'engineeringDelivery/engineeringOrder/index', //工程单列表
  AddEngineeringOrder: 'engineeringDelivery/engineeringOrder/addEngineeringOrder', //新建工程单
  EngineeringOrderDetail: 'engineeringDelivery/engineeringOrder/engineeringOrderDetail', //工程单详情
  EngineeringOrderAudit: 'engineeringDelivery/engineeringOrder/engineeringOrderAudit/index', //审核工单
  EngineeringOrderRevise: 'engineeringDelivery/engineeringOrder/engineeringOrderRevise/index', //工单修订
  //工程交付 - 全部工程
  AllEngineering: 'engineeringDelivery/allEngineering/index', //工程列表
  AddEngineering: 'engineeringDelivery/allEngineering/addEngineering', //新建工程
  EngineeringDetail: 'engineeringDelivery/allEngineering/engineeringDetail', //工程详情
  EngineeringAudit: 'engineeringDelivery/allEngineering/engineeringAudit/index', //审核工程
  EngineeringOver: 'engineeringDelivery/allEngineering/engineeringOver/index', //完成工程
  EngineeringRevise: 'engineeringDelivery/allEngineering/engineeringRevise/index', //工修订程
  //工程交付 - 参与工程
  InvolvedEngineering: 'engineeringDelivery/involvedEngineering/index', //工程列表
  InvolvedEngineeringDetail: 'engineeringDelivery/involvedEngineering/InvolvedEngineeringDetail', //工程列表
  //工程交付 - 基础配置
  EngineeringMatters: 'engineeringDelivery/engineeringBaseConfig/engineeringMatters/index', //工程事项列表
  EngineeringStage: 'engineeringDelivery/engineeringBaseConfig/engineeringStage/index', //工程阶段列表
  EngineeringType: 'engineeringDelivery/engineeringBaseConfig/engineeringType/index', //工程类型列表
  //drsp-事项工单
  // EventProjects: 'eventOrder/projects/index',//巡检工单 - 巡检项目
  // EventProject: 'eventOrder/projects/addProject',//新增巡检项目
  // EventProjectsDetail: 'eventOrder/projects/projectsDetail',//巡检项目详情

  EventTasks: 'eventOrder/tasks/index', //事项工单 - 事项任务
  AddEventTask: 'eventOrder/tasks/addTask', //新增事项任务
  EventTaskDetail: 'eventOrder/tasks/taskDetail', //事项任务详情

  EventOrder: 'eventOrder/order/index', //事项工单 - 全部工单列表
  AddEventOrder: 'eventOrder/order/addOrder', //新增事项单
  EventOrderDetail: 'eventOrder/order/orderDetail', //事项单详情
  EventAudit: 'eventOrder/order/audit/index', //事项单 - 审核工单
  EventRevise: 'eventOrder/order/revise/index', //事项单 - 工单修订
  EventTemplate: 'eventOrder/template/index', //事项工单 - 事项模板
  EventTemplateContent: 'eventOrder/template/templateContent', //事项工单 - 事项模板内容

  EventType: 'eventOrder/type/index', //事项工单 - 事项类型
  /******************  数据驾驶舱**************************/
  NetworkStatistics: 'dataCockpit/orderStatistics/networkStatistics', // 网点统计
  ProviderStatistics: 'dataCockpit/orderStatistics/providerStatistics', // 网点统计
  Maintenance: 'dataCockpit/maintenance', // 设备维修
  ServiceEfficiency: 'dataCockpit/serviceEfficiency', // 服务效率
  ServiceQuality: 'dataCockpit/serviceQuality', // 服务质量
  PointSetting: 'dataCockpit/statisticalSettings/pointSetting', // 统计设置
  SettlementTemplateManagement: 'settlementCenter/SettlementTemplateManagement', // 结算模板管理
  // 结算中心
  SettlementCenter: 'settlementCenter/SettlementTemplateManagement', // 结算模板管理
  SettlementTemplateManagementDetail: 'settlementCenter/SettlementTemplateManagementDetail', // 结算模板管理详情
  MaintenanceProjectSettlement: 'outputValueSettlementManage/MaintenanceProjectSettlement', // 产值结算管理 - 维修工程结算
  SettlementInspectionTasks: 'outputValueSettlementManage/SettlementInspectionTasks', // 产值结算管理 - 巡检任务结算
  EngineeringProjectSettlement: 'outputValueSettlementManage/EngineeringProjectSettlement', // 产值结算管理 - 工程项目结算
  MaintenanceProjectSettlementDetail: 'outputValueSettlementManage/MaintenanceProjectSettlementDetail', // 发票到款登记
  SettlementInspectionTaskDetail: 'outputValueSettlementManage/SettlementInspectionTaskDetail', // 巡检任务结算 详情
  EngineeringProjectSettlementDetail: 'outputValueSettlementManage/EngineeringProjectSettlementDetail', // 产值结算管理 - 工程项目结算详情

  // 收款中心
  ReceiptManagement: 'CollectionCenter/ReceiptManagement', // 收款单管理
  ReceiptManagementDetails: 'CollectionCenter/receiptManagementDetails', // 收款单管理
  ReceiptEntry: 'CollectionCenter/ReceiptEntry', // 发票到款登记

  // 费用中心
  CostCenterReceiptManagement: 'CostCenter/ReceiptManagement', // 收款单管理
  CostCenterReceiptManagementDetails: 'CostCenter/receiptManagementDetails', // 收款单管理
  CostCenterReceiptEntry: 'CostCenter/ReceiptEntry', // 发票到款登记,
  /*********************2.8.6 **********************/
  InspectionTask: 'inspectionServices/inspectionTask', // 巡检工单 - 巡检任务
  InspectionServicesTaskDetail: 'inspectionServices/inspectionTaskDetail', // 巡检工单 - 巡检任务详情
  InspectionWorkOrder: 'inspectionServices/inspectionWorkOrder', // 巡检工单 - 全部工单列表
  InspectionWorkOrderDetail: 'inspectionServices/inspectionWorkOrderDetail', // 巡检工单 - 全部工单列表详情
  /*************2.8.7-工程服务******************/
  EngineeringProject: 'engineeringServices/engineeringProject', // 工程服务 - 工程项目
  EngineeringProjectDetail: 'engineeringServices/engineeringProjectDetail', // 工程服务 - 工程项目详情
  EngineeringServicesOrderDetail: 'engineeringServices/engineeringOrderDetail', // 工程服务 - 工程订单详情
  /*********************************2.9********************/
  WarehouseList: 'warehouseConfiguration/warehouseList/index', // 仓库配置 - 仓库列表
  WarehouseStock: 'warehouseConfiguration/warehouseStock/index', // 仓库配置 - 仓库库存
  InventoryList: 'warehouseConfiguration/inventoryList/index', // 库存管理 - 库存列表
  SparePartsDetail: 'warehouseConfiguration/inventoryList/sparePartsDetail', // 库存管理 - 库存列表详情
  StockManagement: 'warehouseConfiguration/stockManagement/index', //  出入库管理
  StockDetail: 'warehouseConfiguration/stockManagement/stockDetail', //  出入库管理详情
  CollaborativeApplication: 'warehouseConfiguration/collaborativeManagement/collaborativeApplication', // 协同管理-协同申请
  CollaborativeAllocation: 'warehouseConfiguration/collaborativeManagement/collaborativeAllocation', // 协同管理-协同分配
  CirculationDetail: 'warehouseConfiguration/collaborativeManagement/circulationDetail', // 协同管理-流转详情
  /*********************************2.9********************/
  // 众包管理
  TaskMarketplace: 'outManage/TaskMarketplace/index', // 众包管理 - 众包广场
  MyApplications: 'outManage/MyApplications/index', // 众包管理 - 我的申请
  MyPublishedTasks: 'outManage/MyPublishedTasks/index', // 众包管理 - 我的发布
  ExecutionManagement: 'outManage/ExecutionManagement/index', // 众包管理 -我的众包管理
  DeliverySettlement: 'outManage/DeliverySettlement/index', // 众包管理 - 交付结算
  CreateOutsourcingTask: 'outManage/MyPublishedTasks/createOutsourcingTask', // 众包管理 - 新建众包
  TaskOverview: 'outManage/MyPublishedTasks/taskOverview', // 众包管理 - 众包详情
  MyApplicationsDetail: 'outManage/MyApplications/myApplicationsDetail', // 众包管理 - 众包详情
  OutsourcingTaskDetails: 'outManage/ExecutionManagement/outsourcingTaskDetails', // 众包管理 - 众包详情
  DeliverySettlementDetails: 'outManage/DeliverySettlement/deliverySettlementDetails', // 众包管理 - 交付结算详情
  DeviceInfoManagement: 'infoDeviceManagement/deviceInfoManagement/index', // 设备信息管理
  DeviceTypeManagement: 'infoDeviceManagement/deviceTypeManagement/index', // 设备类型管理
  InformatizationEquipmentDetails: 'infoDeviceManagement/deviceInfoManagement/informatizationEquipmentDetails', // 资产管理-服务商设备记录详情
  /************************ 排查项目 ********************/
  DiagnosisPlan: 'Diagnosis/diagnosisPlan', // 排查项目
  DiagnosisPlanDetail: 'Diagnosis/diagnosisPlanDetail', // 排查项目详情
  // 排查任务
  DiagnosisTask: 'Diagnosis/diagnosisTask', // 排查任务
  DiagnosisTaskDetail: 'Diagnosis/diagnosisTaskDetail', // 排查任务详情
  // 排查工单
  DiagnosisOrder: 'Diagnosis/diagnosisOrder', // 排查工单
  DiagnosisOrderDetail: 'Diagnosis/diagnosisOrderDetail', // 排查工单详情
  // 排查结果
  DiagnosisResult: 'Diagnosis/diagnosisResult', // 排查结果
  // 新建排查项目
  DiagnosisPlanCreate: 'Diagnosis/createProject', // 新建排查项目
  DiagnosisTaskCreate: 'Diagnosis/createTask', // 新建排查任务
  DiagnosisOrderCreate: 'Diagnosis/createOrder', // 新建排查工单
  VendorManagement: 'AssetManagement/vendorManagement', // 资产管理-制造商管理
  ProductManagement: 'AssetManagement/productManagement', // 资产管理-产品管理
  StockLedger: 'AssetManagement/stockLedger', // 资产管理-库存台账
  StockLedgerDetail: 'AssetManagement/stockLedgerDetail', // 资产管理-库存台账详情
  VendorDeviceStatistics: 'AssetAnalysis/vendorDeviceStatistics/index', // 资产管理-服务商设备统计
  RepairLedgerStatistics: 'AssetAnalysis/repairLedgerStatistics/index', // 资产管理-维修台账统计
  DeviceRecordDetail: 'AssetAnalysis/vendorDeviceStatistics/deviceRecordDetail', // 资产管理-服务商设备记录详情
  AssetInventory: 'AssetAnalysis/assetInventory/index', // 资产管理-资产盘点记录
  AssetInventoryDetail: 'AssetAnalysis/assetInventory/assetInventoryDetail', // 资产管理-资产盘点详情
  AssetInventoryDeviceDetail: 'AssetAnalysis/assetInventory/assetInventoryDeviceDetail', // 资产管理-资产盘点设备详情
  AssetArchive: 'AssetAnalysis/assetArchive/index', // 资产管理-资产档案
  CustomerInvoiceData: 'InvoiceInfoManage/CustomerInvoiceData/index', // 客户开票数据
  MyInvoiceUnits: 'InvoiceInfoManage/MyInvoiceUnits/index', // 我的开票单位

  /******** 业务中心 ***********/
  ContractType: 'businessCenter/contractType/index', //  合同类型
  ProjectCodeList: 'businessCenter/projectCodeList/index', // 项目编号
  ProjectCodeRegister: 'businessCenter/projectCodeRegister/index', // 项目编号注册
  ContractRegister: 'businessCenter/contractRegister/index', // 合同注册
  BusinessCenterContractList: 'businessCenter/contractList/index', // 合同列表

  /******** 3.1.3 ******/
  BrandManage: 'brandSupplierManage/brandManage/index', // 品牌管理
  SupplierManage: 'brandSupplierManage/supplierManage/index', // 供应商管理
  // 工程师领料管理
  MaterialRequestForm: 'materialRequestManage/materialRequestForm/index', // 货品申领单
  MaterialRequestList: 'materialRequestManage/materialRequestList/index', // 货品申领单列表
  HandoverRecordList: 'materialRequestManage/handoverRecordList/index', // 移交记录列表
  HandoverRecordDetail: 'materialRequestManage/handoverRecordDetail/index', // 移交记录详情
  EngineerEquipmentStats: 'engineerInventoryManage/engineerEquipmentStats/index', // 工程师器材统计

  HeldMaterialDetail: 'engineerInventoryManage/heldMaterialDetail/index', // 工程师持有详情
  WarehouseSettingManage: 'inventorySettingManage/warehouseSettingManage/index', // 仓库配置
  WarehouseSettingDetail: 'inventorySettingManage/warehouseSettingManage/warehouseSettingDetail', // 仓库详情

  InventoryDashboard: 'inventorySettingManage/inventoryDashboard/index', // 库存看板
  MaterialDetailList: 'inventorySettingManage/inventoryDashboard/materialDetailList', // 库存详情

  MaterialManageList: 'materialDispatchManage/materialManageList/index', // 申领单管理列表

  MaterialRequestDetail: 'materialDispatchManage/materialRequestDetail/index', // 申领单详情
  MaterialPickList: 'materialDispatchManage/materialPickList/index', // 领料单管理列表

  MaterialPickDetail: 'materialDispatchManage/materialPickDetail/index', // 领料单详情

  ReturnHandoverList: 'materialDispatchManage/returnHandoverList/index', // 退库移交管理列表
  ReturnHandoverDetail: 'materialDispatchManage/returnHandoverDetail/index', // 退库移交管理详情

  /********** 采购管理 ********/
  PurchaseOrderList: 'purchaseManage/purchaseOrderList/index', // 采购订单列表
  PurchaseOrderDetail: 'purchaseManage/purchaseOrderDetail/index', // 采购订单详情
  PurchaseReturnList: 'purchaseManage/purchaseReturnList/index', // 采购退货列表
  PurchaseTaskSummaryList: 'purchaseManage/purchaseTaskSummaryList/index', // 采购任务汇总列表

  PurchaseReturnList: 'purchaseManage/purchaseReturnList/index', // 退货单列表
  PurchaseReturnDetail: 'purchaseManage/purchaseReturnDetail/index', // 退货单详情
  PaymentOrderList: 'purchaseManage/paymentOrderList/index', // 付款单列表
  PaymentOrderDetail: 'purchaseManage/paymentOrderDetail/index', // 付款单详情
  ReconciliationOrderList: 'purchaseManage/reconciliationOrderList/index', // 勾稽单列表
  ReconciliationOrderDetail: 'purchaseManage/reconciliationOrderDetail/index', // 勾稽单详情
  SupplierDetailList: 'purchaseManage/supplierDetailList/index', // 供应商明细列表
  InventoryDetailList: 'purchaseManage/materialDetailList/index', // 货品明细列表
  // 库存管理
  StockInOrderList: 'inventoryManage/stockInOrderList/index', // 入库单列表
  StockInOrderDetail: 'inventoryManage/stockInOrderDetail/index', // 入库单详情
  InventoryQuery: 'inventoryManage/inventoryQuery/index', // 库存查询
  OrgInventoryDashboard: 'inventorySettingManage/orgInventoryDashboard/index', // 组织库存看板
  EngineerHeldMaterial: 'engineerInventoryManage/engineerEquipmentStats/engineerHeldMaterial', // 工程师持有货品查询
  EngineerUsedMaterial: 'engineerInventoryManage/engineerEquipmentStats/engineerUsedMaterial', // 工程师使用货品查询
  SupplierPayableList: 'brandSupplierManage/supplierPayableList/index', // 应付账款管理
  PayableDetailList: 'brandSupplierManage/payableDetailList/index', // 应付账款明细
  StockInDetailList: 'inventoryManage/stockInDetailList/index', // 入库单明细列表

  /*************************   值守服务   ***************************/
  Dashboard: 'dutyService/dashboard/index', // 值守服务看板
  SchedulePlanList: 'dutyService/schedulePlan/schedulePlanList', // 排班方案列表
  SchedulePlanForm: 'dutyService/schedulePlan/schedulePlanForm', // 排班方案表单
  SchedulePlanPreview: 'dutyService/schedulePlan/schedulePlanPreview', // 排班方案预览
  DutyOrderList: 'dutyService/dutyOrder/dutyOrderList', // 值守订单列表
  DutyOrderDetail: 'dutyService/dutyOrder/dutyOrderDetail', // 值守订单详情
  DutyCenterList: 'dutyService/dutyManagement/dutyCenterList/index', // 值守中心管理
  ShiftPlanList: 'dutyService/dutyManagement/shiftPlanList/index', // 排班方案列表
  DutyOverview: 'dutyService/dutyOverview/index' // 值守视图
}

export const PathKeys = {
  Layout: 'Layout',
  EmptyPage: 'EmptyPage',
  // InspectionOrder: 'InspectionOrder',
  InspectionOrderDetail: 'InspectionOrderDetail',
  InspectionTaskDetail: 'InspectionTaskDetail',
  ProjectOrder: 'ProjectOrder',
  ProjectOrderDetail: 'ProjectOrderDetail',
  EngineeringOrder: 'EngineeringOrder', //工程单新
  EngineeringCreate: 'EngineeringCreate', //工程单新
  EngineeringDetail: 'EngineeringDetail', // 工程单新
  InvolvedEngineeringDetail: 'InvolvedEngineeringDetail',
  EngineeringAudit: 'EngineeringAudit', // 工程单新
  EngineeringOver: 'EngineeringOver', // 工程单新
  EngineeringRevise: 'EngineeringRevise', // 工程单新
  RepairOrder: 'RepairOrder',
  WarningOrder: 'WarningOrder',
  RepairDetail: 'RepairDetail',
  RepairOrderPreviewDetail: 'RepairOrderPreviewDetail', // 维修单预览PDF
  ItemOrder: 'ItemOrder',
  ItemOrderDetail: 'ItemOrderDetail',
  OrderCreate: 'OrderCreate',
  RepairCreate: 'RepairCreate',
  RepairAudit: 'RepairAudit',
  ProjectCreate: 'ProjectCreate',

  InspectionCreate: 'InspectionCreate',
  ItemCreate: 'ItemCreate',

  ChangeFeeAudit: 'ChangeFeeAudit',
  Personnel: 'Personnel',
  Role: 'Role',
  ServiceStation: 'ServiceStation',
  Enterprise: 'Enterprise',
  ItemTypeManage: 'ItemTypeManage',
  ConfigManage: 'ConfigManage',
  /****2024-09-03 *****/
  ServicePerformance: 'ServicePerformance', // 服务站绩效设定
  ServiceSetting: 'ServiceSetting', // 服务站绩效设定页
  PerformanceRatio: 'PerformanceRatio', // 绩效占比设定页
  PerformanceRatioDetail: 'PerformanceRatioDetail', // 绩效占比详情
  StatisticalSettings: 'StatisticalSettings', // 统计设定
  ProviderSubsidy: 'ProviderSubsidy',
  EngineerSubsidy: 'EngineerSubsidy',

  /****2024-09-03 *****/
  ProjectTypeManage: 'ProjectTypeManage',
  Engineer: 'Engineer',
  ResourceClient: 'ResourceClient',
  ClientContact: 'ClientContact',
  OutsourceRecord: 'OutsourceRecord',
  EmployeeList: 'EmployeeList',
  EmployeeAddEdit: 'EmployeeAddEdit',
  PersonOutsourceAddEdit: 'PersonOutsourceAddEdit',
  ClientOutsourceAddEdit: 'ClientOutsourceAddEdit',
  ClientOutsourceDetail: 'ClientOutsourceDetail',
  PersonnelOutsourceDetail: 'PersonnelOutsourceDetail',

  ContractList: 'ContractList',
  ContractCreate: 'ContractCreate',
  ContractDetail: 'ContractDetail',
  ProjectProcess: 'ProjectProcess',
  ProjectSOP: 'ProjectSOP',
  MonitorTemplate: 'MonitorTemplate',

  ProviderArchiveList: 'ProviderArchiveList',
  EngineerArchiveList: 'EngineerArchiveList',
  EngineerApproveList: 'EngineerApproveList',
  EngineerDetail: 'EngineerDetail',
  BankClientList: 'BankClientList',

  EngineeringProjectManage: 'EngineeringProjectManage',
  EngineeringProjectCreate: 'EngineeringProjectCreate',
  EngineeringProjectDetail: 'EngineeringProjectDetail',
  EngineeringApprove: 'EngineeringApprove',
  MonitorProcess: 'MonitorProcess',
  MonitorDetail: 'MonitorDetail',
  MonitorTaskDetail: 'MonitorTaskDetail',
  ServicePlanManage: 'ServicePlanManage',
  MonitorContentSetting: 'MonitorContentSetting',

  OperationRepairOrder: 'OperationRepairOrder',
  OperationRepairCreate: 'OperationRepairCreate',
  OperationRepairOrderDetail: 'OperationRepairOrderDetail',
  OrderPreviewDetail: 'OrderPreviewDetail', // 运维服务订单预览详情
  ToDoOrder: 'ToDoOrder',
  ToDoOrderDetail: 'ToDoOrderDetail',

  // 统计分析
  WorkOrder: 'WorkOrder',
  Performancesta: 'Performancesta',
  EngineerPerformance: 'EngineerPerformance',
  ServiceStationPerformance: 'ServiceStationPerformance',
  EngineerCycle: 'EngineerCycle',
  CycleRecord: 'CycleRecord',
  ServiceProviderList: 'ServiceProviderList',
  ServiceProviderDetail: 'ServiceProviderDetail',
  AreaPersonBusy: 'AreaPersonBusy',
  AreaBusy: 'AreaBusy',
  AllPersonBusy: 'AllPersonBusy',
  QutletsOrder: 'QutletsOrder',

  //系统设置
  Equipment: 'Equipment',
  ProductList: 'ProductList',
  Timeliness: 'Timeliness',
  //备案管理
  FilingApply: 'FilingApply',
  CustomeList: 'CustomeList',
  CustomerInfo: 'CustomerInfo',
  // 运维服务-参数设置
  ParamConfig: 'ParamConfig',
  ServiceScenarios: 'ServiceScenarios', // 2.8.1-服务场景
  SceneContent: 'SceneContent', // 2.8.1-服务场景-内容设置
  //工程交付权限key
  EngineeringOrderDetail: 'EngineeringOrderDetail',

  // 事项工单
  // EventProjects: 'EventProjects',//巡检工单 - 巡检项目
  // EventProject: 'EventProject',//新增巡检项目
  // EventProjectsDetail: 'EventProjectsDetail',//巡检项目详情
  EventTasks: 'EventTasks', //巡检工单 - 巡检任务
  AddEventTask: 'AddEventTask', //新增巡检任务
  EventTaskDetail: 'EventTaskDetail', //巡检任务详情
  EventOrder: 'EventOrder', //巡检工单 - 巡检单
  // AddEventOrder: 'AddEventOrder',//新增巡检单
  EventOrderDetail: 'EventOrderDetail', //巡检单详情
  EventAudit: 'EventAudit', //巡检单 - 审核工单
  EventRevise: 'EventRevise', //巡检单 - 工单修订
  EventTemplate: 'EventTemplate', //巡检工单 - 巡检模板
  EventTemplateContent: 'EventTemplateContent', //巡检工单 - 巡检模板内容
  EventType: 'EventType', // 事项工单 - 事项类型
  /******************  数据驾驶舱**************************/
  NetworkStatistics: 'NetworkStatistics', // 网点统计
  ProviderStatistics: 'ProviderStatistics', // 网点统计
  Maintenance: 'Maintenance', // 设备维修
  ServiceEfficiency: 'ServiceEfficiency', // 服务效率
  ServiceQuality: 'ServiceQuality', // 服务质量
  PointSetting: 'PointSetting', // 统计设置
  SettlementTemplateManagement: 'SettlementTemplateManagement', // 结算模板管理
  SettlementTemplateManagementDetail: 'SettlementTemplateManagementDetail', // 结算模板管理详情
  ReceiptManagement: 'ReceiptManagement', // 收款单管理
  ReceiptManagementDetails: 'ReceiptManagementDetails', // 收款单详情
  ReceiptEntry: 'ReceiptEntry', // 发票到款登记
  // 费用中心
  CostCenterReceiptManagement: 'CostCenterReceiptManagement', // 收款单管理
  CostCenterReceiptManagementDetails: 'CostCenterReceiptManagementDetails', // 收款单管理
  CostCenterReceiptEntry: 'CostCenterReceiptEntry', // 发票到款登记
  SettlementInspectionTasks: 'SettlementInspectionTasks', // 巡检任务结算
  MaintenanceProjectSettlement: 'MaintenanceProjectSettlement', // 维修工程结算
  EngineeringProjectSettlement: 'EngineeringProjectSettlement', // 工程项目结算
  MaintenanceProjectSettlementDetail: 'MaintenanceProjectSettlementDetail', // 维修工程结算详情
  SettlementInspectionTaskDetail: 'SettlementInspectionTaskDetail', // 巡检任务结算 详情
  EngineeringProjectSettlementDetail: 'EngineeringProjectSettlementDetail', // 工程项目结算详情
  /*********************2.8.6 **********************/
  InspectionTask: 'InspectionTask', // 巡检工单 - 巡检任务
  InspectionServicesTaskDetail: 'InspectionServicesTaskDetail', // 巡检工单 - 巡检任务详情
  InspectionWorkOrder: 'InspectionWorkOrder', // 巡检工单 - 巡检工单
  InspectionWorkOrderDetail: 'InspectionWorkOrderDetail', // 巡检工单 - 巡检工单详情
  /*************2.8.7-工程服务******************/
  EngineeringProject: 'EngineeringProject',
  EngineeringProjectDetail: 'EngineeringProjectDetail',
  EngineeringServicesOrderDetail: 'EngineeringServicesOrderDetail',
  /***************** 2.9 ***********/
  WarehouseList: 'WarehouseList',
  WarehouseStock: 'WarehouseStock',
  InventoryList: 'InventoryList',
  SparePartsDetail: 'SparePartsDetail',
  StockManagement: 'StockManagement',
  StockDetail: 'StockDetail',
  CollaborativeApplication: 'CollaborativeApplication',
  CollaborativeAllocation: 'CollaborativeAllocation',
  CirculationDetail: 'CirculationDetail',
  // 众包管理
  TaskMarketplace: 'TaskMarketplace', // 众包管理 - 众包广场
  MyApplications: 'MyApplications', // 众包管理 - 我的申请
  MyPublishedTasks: 'MyPublishedTasks', // 众包管理 - 我的发布
  ExecutionManagement: 'ExecutionManagement', // 众包管理 -我的众包管理
  DeliverySettlement: 'DeliverySettlement', // 众包管理 - 交付结算
  CreateOutsourcingTask: 'CreateOutsourcingTask', // 众包管理 - 新建众包
  TaskOverview: 'TaskOverview', // 众包管理 - 众包详情
  OutsourcingTaskDetails: 'OutsourcingTaskDetails', // 众包管理 - 众包详情
  DeliverySettlementDetails: 'DeliverySettlementDetails', // 众包管理 - 交付结算详情
  DeviceInfoManagement: 'DeviceInfoManagement', // 设备信息管理
  DeviceTypeManagement: 'DeviceTypeManagement', // 设备类型管理
  InformatizationEquipmentDetails: 'InformatizationEquipmentDetails', // 设备类型 详情
  MyApplicationsDetail: 'MyApplicationsDetail', // 众包管理 - 众包详情
  /************************ 排查项目 ********************/
  DiagnosisPlan: 'DiagnosisPlan', // 排查项目
  DiagnosisPlanDetail: 'DiagnosisPlanDetail', // 排查项目详情
  // 排查任务
  DiagnosisTask: 'DiagnosisTask', // 排查任务
  DiagnosisTaskDetail: 'DiagnosisTaskDetail', // 排查任务详情
  // 排查工单
  DiagnosisOrder: 'DiagnosisOrder', // 排查工单
  DiagnosisOrderDetail: 'DiagnosisOrderDetail', // 排查工单详情
  // 排查结果
  DiagnosisResult: 'DiagnosisResult', // 排查结果
  // 新建排查项目
  DiagnosisPlanCreate: 'DiagnosisPlanCreate', // 新建排查项目
  DiagnosisTaskCreate: 'DiagnosisTaskCreate', // 新建排查任务
  DiagnosisOrderCreate: 'DiagnosisOrderCreate', // 新建排查工单
  VendorManagement: 'VendorManagement', // 资产管理-制造商管理
  ProductManagement: 'ProductManagement', // 资产管理-产品管理
  StockLedger: 'StockLedger', // 资产管理-库存台账
  StockLedgerDetail: 'StockLedgerDetail', // 资产管理-库存台账详情
  VendorDeviceStatistics: 'VendorDeviceStatistics', // 资产管理-服务商设备统计
  RepairLedgerStatistics: 'RepairLedgerStatistics', // 资产管理-维修台账统计
  DeviceRecordDetail: 'DeviceRecordDetail', // 资产管理-服务商设备记录详情
  AssetInventory: 'AssetInventory', // 资产管理-资产盘点记录
  AssetInventoryDetail: 'AssetInventoryDetail', // 资产管理-资产盘点详情
  AssetInventoryDeviceDetail: 'AssetInventoryDeviceDetail', // 资产管理-资产盘点设备详情
  AssetArchive: 'AssetArchive', // 资产管理-资产档案
  CustomerInvoiceData: 'CustomerInvoiceData', // 客户开票数据
  MyInvoiceUnits: 'MyInvoiceUnits', // 我的开票单位

  /******** 业务中心 ***********/
  ContractType: 'ContractType', //  合同类型
  ProjectCodeList: 'ProjectCodeList', // 项目编号
  ProjectCodeRegister: 'ProjectCodeRegister', // 项目编号注册
  ContractRegister: 'ContractRegister', // 合同注册
  BusinessCenterContractList: 'BusinessCenterContractList', // 合同列表

  /******** 3.1.3 ***********/

  BrandManage: 'BrandManage', // 品牌管理
  SupplierManage: 'SupplierManage', // 供应商管理
  // 工程师领料管理
  MaterialRequestForm: 'MaterialRequestForm', // 货品申领单
  MaterialRequestList: 'MaterialRequestList', // 货品申领单列表
  HandoverRecordList: 'HandoverRecordList', // 移交记录列表
  HandoverRecordDetail: 'HandoverRecordDetail', // 移交记录详情
  EngineerEquipmentStats: 'EngineerEquipmentStats', // 工程师器材统计
  HeldMaterialDetail: 'HeldMaterialDetail', // 工程师持有详情
  WarehouseSettingManage: 'WarehouseSettingManage', // 仓库配置
  WarehouseSettingDetail: 'WarehouseSettingDetail', // 仓库详情
  InventoryDashboard: 'InventoryDashboard', // 库存看板
  MaterialDetailList: 'MaterialDetailList', // 库存详情

  MaterialManageList: 'MaterialManageList', // 申领单管理列表
  MaterialRequestDetail: 'MaterialRequestDetail', // 申领单详情
  MaterialPickList: 'MaterialPickList', // 领料单管理列表
  MaterialPickDetail: 'MaterialPickDetail', // 领料单详情
  ReturnHandoverList: 'ReturnHandoverList', // 退库移交管理列表
  ReturnHandoverDetail: 'ReturnHandoverDetail', // 退库移交管理详情

  /****** 采购管理 *****/
  PurchaseOrderList: 'PurchaseOrderList', // 采购订单列表
  PurchaseOrderDetail: 'PurchaseOrderDetail', // 采购订单详情
  PurchaseTaskSummaryList: 'PurchaseTaskSummaryList', // 采购任务汇总列表
  PurchaseReturnList: 'PurchaseReturnList', // 退货单列表
  PurchaseReturnDetail: 'PurchaseReturnDetail', // 退货单详情
  PaymentOrderList: 'PaymentOrderList', // 付款单列表
  PaymentOrderDetail: 'PaymentOrderDetail', // 付款单详情
  ReconciliationOrderList: 'ReconciliationOrderList', // 勾稽单列表
  ReconciliationOrderDetail: 'ReconciliationOrderDetail', // 勾稽单详情
  SupplierDetailList: 'SupplierDetailList', // 供应商明细列表
  InventoryDetailList: 'InventoryDetailList', // 货品明细列表

  // 库存管理
  StockInOrderList: 'StockInOrderList', // 入库单列表
  StockInOrderDetail: 'StockInOrderDetail', // 入库单详情
  InventoryQuery: 'InventoryQuery', // 库存查询
  OrgInventoryDashboard: 'OrgInventoryDashboard', // 组织库存看板
  EngineerHeldMaterial: 'EngineerHeldMaterial', // 工程师持有货品查询
  EngineerUsedMaterial: 'EngineerUsedMaterial', // 工程师使用货品查询
  SupplierPayableList: 'SupplierPayableList', // 应付账款管理
  PayableDetailList: 'PayableDetailList', // 应付账款明细
  StockInDetailList: 'StockInDetailList', // 入库单明细列表
  /*************************   值守服务   ***************************/
  Dashboard: 'Dashboard', // 值守服务看板
  SchedulePlanList: 'SchedulePlanList', // 排班方案列表
  SchedulePlanForm: 'SchedulePlanForm', // 排班方案表单
  SchedulePlanPreview: 'SchedulePlanPreview', // 排班方案预览
  DutyOrderList: 'DutyOrderList', // 值守订单列表
  DutyOrderDetail: 'DutyOrderDetail', // 值守订单详情
  DutyCenterList: 'DutyCenterList', // 值守中心管理
  ShiftPlanList: 'ShiftPlanList', // 排班方案列表
  DutyOverview: 'DutyOverview' // 值守视图
}
