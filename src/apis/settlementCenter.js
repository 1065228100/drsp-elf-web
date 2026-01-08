/*
 * @Author: JPF
 * @Date: 2024-11-15 17:23:47
 * @LastEditors: JPF
 * @LastEditTime: 2024-11-20 15:09:23
 * @Description:
 */
import $ajax from './../script/ajax'

// 查询结算模板列表
export function getSettlementTemplateList(data) {
  return $ajax({ url: `/drsp_elf/settlement/template/list`, method: 'POST', type: 'body', data: data || {} })
}

// 查询结算模板列表
export function getSettlementTemplateListByPage(data) {
  return $ajax({ url: `/drsp_elf/settlement/template/page`, method: 'POST', type: 'body', data: data || {} })
}
// 查询结算规则详情
export function getSettlementTemplateDetail(id) {
  return $ajax({ url: `/drsp_elf/settlement/template/detail?id=${id}`, method: 'GET' })
}

// 删除结删除结算模板
export function deleteSettlementTemplate(id) {
  return $ajax({ url: `/drsp_elf/settlement/template/delete?id=${id}`, method: 'DELETE', type: 'body' })
}

// 修改结算模板
export function updateSettlementTemplate(data) {
  return $ajax({ url: '/drsp_elf/settlement/template/update', method: 'POST', type: 'body', data: data || {} })
}

// 收款单管理-创建收款单
export function settlementReceiptCreate(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/create', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-收款单分页
export function settlementReceiptPage(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/page', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-删除收款单
export function settlementReceiptDelete(receiptId) {
  return $ajax({ url: `/drsp_elf/settlement/receipt/delete?receiptId=${receiptId}`, method: 'DELETE', type: 'body' })
}
// 收款单管理-修改收款单
export function settlementReceiptUpdate(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/update', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-查询收款单详情
export function settlementReceiptDetail(receiptId) {
  return $ajax({ url: `/drsp_elf/settlement/receipt/detail?receiptId=${receiptId}`, method: 'GET' })
}
// 更新收款单附件报告和工单、发票
export function settlementReceiptDetailUpdate(data) {
  return $ajax({ url: `/drsp_elf/settlement/receipt/detail/update`, method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-提交收款单-提交审定
export function settlementReceiptDetailSubmit(data) {
  return $ajax({ url: `/drsp_elf/settlement/receipt/submit`, method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-提交收款单-驳回/通过
export function settlementReceiptApproved(data) {
  return $ajax({ url: `/drsp_elf/settlement/receipt/approved`, method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-查询-未添加的工单列表
export function settlementReceiptOrderList(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/order/list', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-确认到款
export function settlementReceiptPayment(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/payment', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-到款登记page
export function settlementReceiptInvoicesPage(data) {
  return $ajax({ url: '/drsp_elf/settlement/receipt/invoices/page', method: 'POST', type: 'body', data: data || {} })
}
// 收款单管理-到款登记弹窗
export function settlementReceiptInvoicesPaymentRegister(data) {
  return $ajax({
    url: '/drsp_elf/settlement/receipt/invoices/payment_register',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 收款单管理-上传发票
export function settlementReceiptInvoicesUpload(data) {
  return $ajax({
    url: '/drsp_elf/settlement/receipt/invoice/upload',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 收款单管理-上传其他附件
export function settlementReceiptOtherFileUpload(data) {
  return $ajax({
    url: '/drsp_elf/settlement/receipt/otherFile/upload',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 收款单管理-删除发票
export function settlementReceiptInvoicesDelete(invoiceId) {
  return $ajax({
    url: `/drsp_elf/settlement/receipt/invoice/delete?invoiceId=${invoiceId}`,
    method: 'DELETE',
    type: 'body'
  })
}
// 收款单管理-删除其他附件
export function settlementReceiptOtherFileDelete(fileId) {
  return $ajax({
    url: `/drsp_elf/settlement/receipt/otherFile/delete?fileId=${fileId}`,
    method: 'DELETE',
    type: 'body'
  })
}

// 客户开票资料-分页查询
export function customerInvoicePage(data) {
  return $ajax({
    url: '/drsp_elf/invoice/page',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 新增结算模板
export function addSettlementTemplate(data) {
  return $ajax({ url: '/drsp_elf/settlement/template/create', method: 'POST', type: 'body', data: data || {} })
}

// 初始化结算模板
export function initTemplate(id) {
  return $ajax({ url: `/drsp_elf/settlement/template/initialize?id=${id}`, method: 'GET', type: 'body' })
}

// 更新结算规则详情
export function updateTemplateDetail(data) {
  return $ajax({ url: `/drsp_elf/settlement/template/update/detail`, method: 'POST', type: 'body', data: data || {} })
}

// 获取税费部分表格数据
export function getTaxFeeSection(data) {
  return $ajax({ url: `/drsp_elf/settlement/template/taxEnum`, method: 'GET', type: 'query', data: data || {} })
}

// 分页查询维修工程结算列表
export function getMaintenanceProjectSettlement(data) {
  return $ajax({ url: `/drsp_elf/settlement/order/page`, method: 'POST', type: 'body', data: data || {} })
}

// 删除维修工程结算列表
export function deleteMaintenanceProjectSettlement(id) {
  return $ajax({ url: `/drsp_elf/settlement/order/delete?id=${id}`, method: 'DELETE', type: 'body' })
}

// 获取结算详情
export function getMaintenanceProjectSettlementDetail(id) {
  return $ajax({ url: `/drsp_elf/settlement/order/detail?id=${id}`, method: 'get', type: 'body' })
}

// 发起结算单
export function initiateSettlementStatement(data) {
  return $ajax({ url: `/drsp_elf/settlement/order/launch`, method: 'POST', type: 'body', data: data || {} })
}

// 删除维修工程结算列表
export function getTrackingProcessData(data) {
  return $ajax({ url: `/drsp_elf/order/all_event/list`, method: 'get', type: 'query', data: data || {} })
}

// 导出结算列表
export function exportMaintenanceProjectSettlement(data) {
  return $ajax({ url: `/drsp_elf/settlement/order/page/export`, method: 'POST', type: 'body', data: data || {} })
}

// 更新结算单详情
export function updateMaintenanceProjectSettlementDetail(data) {
  return $ajax({ url: `/drsp_elf/settlement/order/update/detail`, method: 'POST', type: 'body', data: data || {} })
}

// 通过核算 / 核算退回接口
export function adoptAndRefuseSettlementOrder(data) {
  return $ajax({
    url: `/drsp_elf/settlement/order/review`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 通过核算 / 核算退回接口
export function informatizationContractPageAPI(data) {
  return $ajax({ url: `/drsp_elf/informatization/contract/page`, method: 'POST', type: 'body', data: data || {} })
}
// 客户开票资料-新增
export function customerInvoiceCreate(data) {
  return $ajax({
    url: '/drsp_elf/invoice/create',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 客户开票资料-编辑
export function customerInvoiceUpdate(data) {
  return $ajax({
    url: '/drsp_elf/invoice/modify',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 客户开票资料删除
export function customerInvoiceDelete(invoiceId) {
  return $ajax({ url: `/drsp_elf/invoice/delete/${invoiceId}`, method: 'GET' })
}
// 客户开票资料-列表
export function invoiceListWithTenantId(data) {
  return $ajax({ url: `/drsp_elf/invoice/list_with_tenantId`, method: 'GET', type: 'query', data: data || {} })
}

// tenant_cooperate/list
export function tenantCooperateList(data) {
  return $ajax({ url: `/drsp_operation/tenant_cooperate/list`, method: 'POST', type: 'body', data: data || {} })
}

/******* 业务中心 ********/
// 部门树
export const departmentTree = (data) => {
  return $ajax({ url: `/drsp_operation/department/tree`, method: 'GET', type: 'query', data: data || {} })
}
//创建合同类型
export const contractTypeCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract_type/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 修改合同类型
export const contractTypeModify = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract_type/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 分页查询合同类型列表
export const contractTypeList = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract_type/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// /project_contract/contract_type/delete/{contractTypeId}
export const contractTypeDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract_type/delete/${data.contractTypeId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 查询合同简易信息列表
export const contractList = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 分页查询项目列表
export const projectPage = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 查询项目列表
export const projectList = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 创建合同
export const contractCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 修改合同
export const contractModify = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 查询合同详情
export const contractDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/detail/${data.contractId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 查询项目详情
export const projectDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/detail/${data.projectId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 创建项目
export const projectCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 修改项目
export const projectModify = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 合同分页
export const contractPage = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 删除项目
export const projectDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/project/delete/${data.projectId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 删除合同
export const contractDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/project_contract/contract/delete//${data.contractId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

/********* 3.1.3 *********/

// 分页查询品牌列表
export const brandPage = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/brand/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 创建品牌
export const brandCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/brand/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 修改品牌
export const brandModify = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/brand/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 删除品牌
export const brandDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/brand/delete/${data.brandId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 分页查询供应商列表
export const supplierPage = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
//创建供应商
export const supplierCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 修改供应商
export const supplierModify = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 查询供应商详情
export const supplierDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/detail/${data.supplierId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 删除供应商
export const supplierDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/delete/${data.supplierId}`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 查询供应商列表
export const supplierList = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/supplier/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 分页查询采购单列表
export const purchasePage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 创建采购单
export const purchaseCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 重新申请-采购单
export const purchaseReapply = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/reapply`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 采购单相关接口
export const purchaseDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/detail/${data.purchaseId}`,
    method: 'GET'
  })
}

// 采购单-取消
export const purchaseCancel = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/cancel`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 采购单-审核
export const purchaseApprove = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/approve`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 采购单-撤销
export const purchaseRevoke = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/revoke`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

export const purchaseEquipmentStatPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/equipment/stat/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 查询品牌简易信息列表
export const brandList = (data) => {
  return $ajax({
    url: `/drsp_elf/brand_supplier/brand/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 创建申领单
export const equipmentApplyOrderCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 仓库列表
export const warehouseList = (data) => {
  return $ajax({
    url: `/drsp_elf/warehouse/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 器材申领单分页列表
export const equipmentApplyOrderPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 子领用单列表
export const equipmentReceiveOrderList = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 获取申领单详情
export const equipmentApplyOrderDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/detail`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 删除申领单
export const equipmentApplyOrderDelete = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/delete`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 移交单分页列表
export const equipmentTransferOrderPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/transfer/order/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 获取移交单详情
export const equipmentTransferOrderDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/transfer/order/detail`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// /equipment/apply/order/modify
export const equipmentApplyOrderModify = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 创建领用单
export const equipmentReceiveOrderCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 领用单分页列表
export const equipmentReceiveOrderPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 申领单提交
export const equipmentApplyOrderSubmit = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/submit`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 退回申领单
export const equipmentApplyOrderBack = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/back`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 获取领用单详情
export const equipmentReceiveOrderDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/detail`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 领用单出库

export const equipmentReceiveOrderShipment = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/shipment`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 编辑领用单
export const equipmentReceiveOrderModify = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/receive/order/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 获取移交单详情
export const getEquipmentTransferOrderDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/transfer/order/detail`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}
// 确认移交单
export const confirmEquipmentTransferOrder = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/transfer/order/confirm`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 关闭流转单
export const closeEquipmentFlowOrder = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/flow/order/close`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 退货单-分页查询列表
export const getPurchaseBackPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/back/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 退货单-创建
export const createPurchaseBack = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/back/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 退货单-撤销
export const revokePurchaseBack = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/back/revoke`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 退货单-审核
export const approvePurchaseBack = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/back/approve`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 付款单-查询供应商付款信息
export const purchasePaymentSupplier = (supplierId) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/supplier/${supplierId}`,
    method: 'GET',
    type: 'query',
    data: {}
  })
}
// 付款单-查询详情
export const purchasePaymentDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/detail/${data.paymentId}`,
    method: 'GET',
    type: 'body',
    data: {}
  })
}
// 付款单-创建
export const purchasePaymentCreate = (data) => {
  return $ajax({
    url: '/drsp_elf/purchase/payment/create',
    method: 'POST',
    type: 'body',
    data: data
  })
}
// 退货单-查询详情
export const purchaseBackDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/back/detail/${data.backId}`,
    method: 'GET',
    type: 'body',
    data: {}
  })
}
// 付款单-撤销
export const purchasePaymentRevoke = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/revoke`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 付款单-审核
export const purchasePaymentApprove = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/approve`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 付款单-分页查询列表
export const purchasePaymentPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 设备-库存-分页查询列表
export const equipmentStorePage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/store/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 勾稽单-分页查询列表
export const purchaseCheckPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/check/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 勾稽单-创建
export const purchaseCheckCreate = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/check/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 勾稽单-查询详情
export const purchaseCheckDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/check/detail/${data.checkId}`,
    method: 'GET',
    type: 'body',
    data: {}
  })
}
// 勾稽单-撤销
export const purchaseCheckRevoke = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/check/revoke`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 勾稽单-审核
export const purchaseCheckApprove = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/check/approve`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 入库单-分页查询列表
export const stockInOrderPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/store/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 采购单列表
export const purchaseUnfinishedList = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/unfinished/list`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 入库单-创建
export const createStockInOrder = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/store/create`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 入库单-查询详情
export const getStockInOrderDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/store/detail/${data.storeId}`,
    method: 'GET',
    type: 'query',
    data: {}
  })
}
// 入库单-审核
export const approveStockInOrder = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/store/approve`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 入库单-撤销
export const revokeStockInOrder = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/store/revoke`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 器材库存详情列表
export const getEquipmentStockDetailList = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/stock/detail/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// /warehouse/stock/detail
export const getWarehouseStockDetail = (data) => {
  return $ajax({
    url: `/drsp_elf/warehouse/stock/detail`,
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

export const getEquipmentStockList = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/stock/list`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 仓库器材修改
export const modifyWarehouseEquipment = (data) => {
  return $ajax({
    url: `/drsp_elf/warehouse/equipment/modify`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 器材库存分页列表
export const getEquipmentStockPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/stock/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 器材库存详情分页列表
export const getEquipmentStockDetailPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/stock/detail/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 供应商应付账款-分页查询统计列表
export const getPurchasePaymentStatPage = (data) => {
  return $ajax({
    url: `/drsp_elf/purchase/payment/stat/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 设备-库存-分页查询统计列表
export const equipmentStoreStatPage = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/store/stat/page`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 申领单完成
export const equipmentApplyOrderFinish = (data) => {
  return $ajax({
    url: `/drsp_elf/equipment/apply/order/finish`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班计划-分页查询
export const dutyPlanPage = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/plan/page',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班计划-创建
export const dutyPlanCreate = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/plan/create',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班计划-修改
export const dutyPlanModify = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/plan/modify',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班计划-详情
export const dutyPlanDetail = (planId) => {
  return $ajax({
    url: `/drsp_elf/duty/plan/detail/${planId}`,
    method: 'GET',
    type: 'query'
  })
}

// 排班计划-发布
export const dutyPlanPublish = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/plan/publish',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 排班计划-删除
export const schedulePlanDelete = (planId) => {
  console.log(planId)
  return $ajax({
    url: `/drsp_elf/duty/plan/delete/${planId}`,
    method: 'GET',
    type: 'query'
  })
}

// 排班计划-停用
export const dutyPlanUnpublish = (planId) => {
  return $ajax({
    url: '/drsp_elf/duty/plan/unpublish',
    method: 'POST',
    type: 'body',
    data: { planId }
  })
}

// 排班计划-预览
export const dutyPlanPreview = (data) => {
  return $ajax({
    url: `/drsp_elf/duty/plan/preview`,
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班方案-分页查询
export const dutySchemePage = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/scheme/page',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班方案-创建
export const dutySchemeCreate = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/scheme/create',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班方案-修改
export const dutySchemeModify = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/scheme/modify',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 排班方案-详情
export const dutySchemeDetail = (schemeId) => {
  return $ajax({
    url: `/drsp_elf/duty/scheme/detail/${schemeId}`,
    method: 'GET',
    type: 'query'
  })
}

// 排班方案-删除
export const dutySchemeDelete = (schemeId) => {
  return $ajax({
    url: `/drsp_elf/duty/scheme/delete/${schemeId}`,
    method: 'GET',
    type: 'query'
  })
}

// 班次方案-根据值守中心ID查询列表
export const dutySchemeListWithCenterId = (centerId) => {
  return $ajax({
    url: '/drsp_elf/duty/scheme/list_with_centerId',
    method: 'GET',
    type: 'query',
    data: { centerId }
  })
}

// 值守中心-查询列表
export const getDutyCenterList = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/center/list',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守中心-创建
export const createDutyCenter = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/center/create',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守中心-修改
export const modifyDutyCenter = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/center/modify',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守中心-删除
export const deleteDutyCenter = (centerId) => {
  return $ajax({
    url: `/drsp_elf/duty/center/delete/${centerId}`,
    method: 'GET'
  })
}

// 值守工位-查询工位列表
export const getDutyStationList = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/station/list',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守工位-创建
export const createDutyStation = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/station/create',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守工位-修改
export const modifyDutyStation = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/station/modify',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守工位-删除
export const deleteDutyStation = (stationId) => {
  return $ajax({
    url: `/drsp_elf/duty/station/delete/${stationId}`,
    method: 'GET'
  })
}

// 值守单-分页查询
export const dutyOrderPage = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/order/page',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守单-批量派发
export const dutyOrderBatchDispatch = (data) => {
  return $ajax({
    url: '/drsp_elf/order/dispatch/batch',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守单-查询详情
export const dutyOrderDetail = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/order/detail',
    method: 'GET',
    type: 'query',
    data: data || {}
  })
}

// 值守看板-统计
export const getDutyBoardStat = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/board/stat',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守视图-查询排班数据
export const getDutyOverview = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/overview',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守视图-导出
export const exportDutyOverview = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/overview/export',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守视图-查询列表
export const getDutyViewList = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/view/list',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守结果分类统计
export const getDutyResultStats = (data) => {
  return $ajax({
    url: '/drsp_elf/duty/view/stat',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}

// 值守单-审核
export const orderApprove = (data) => {
  return $ajax({
    url: '/drsp_elf/order/approve',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
// 值守单-关单
export const orderClose = (data) => {
  return $ajax({
    url: '/drsp_elf/order/close',
    method: 'POST',
    type: 'body',
    data: data || {}
  })
}
