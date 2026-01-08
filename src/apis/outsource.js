import $ajax from './../script/ajax'
import { outsource } from '../config/apis'

export default {
  //个人外包商备案列表
  personnelOutsourceList: (params, options) => {
    return $ajax(Object.assign({ ...outsource.personnelOutsourceList, data: params }, options))
  },
  //企业外包商备案列表
  enterpriseOutsourceList: (params, options) => {
    return $ajax(Object.assign({ ...outsource.enterpriseOutsourceList, data: params }, options))
  },
  //新增编辑个人外包商
  personnelOutsourceSave: (params, options) => {
    return $ajax(Object.assign({ ...outsource.personnelOutsourceSave, data: params }, options))
  },
  //新增编辑企业外包商
  enterpriseOutsourceSave: (params, options) => {
    return $ajax(Object.assign({ ...outsource.enterpriseOutsourceSave, data: params }, options))
  },
  //企业外包商详情
  enterpriseOutsourceDetail: (params, options) => {
    return $ajax(Object.assign({ ...outsource.enterpriseOutsourceDetail, data: params }, options))
  },
  //个人外包商详情
  personnelOutsourceDetail: (params, options) => {
    return $ajax(Object.assign({ ...outsource.personnelOutsourceDetail, data: params }, options))
  },
  //外包商审核
  outsourceAudit: (params, options) => {
    return $ajax(Object.assign({ ...outsource.outsourceAudit, data: params }, options))
  },
  //外包商下的员工列表
  outsourceEmployeeList: (params, options) => {
    return $ajax(Object.assign({ ...outsource.outsourceEmployeeList, data: params }, options))
  },
  //员工新增编辑
  outsourceEmployeeSave: (params, options) => {
    return $ajax(Object.assign({ ...outsource.outsourceEmployeeSave, data: params }, options))
  },
  //员工详情
  employeeDetail: (params, options) => {
    return $ajax(Object.assign({ ...outsource.employeeDetail, data: params }, options))
  },
  //批量导入员工
  batchEmployeeAdd: (params, options) => {
    return $ajax(Object.assign({ ...outsource.batchEmployeeAdd, data: params }, options))
  },
  //审核外包商 员工
  employeeAudit: (params, options) => $ajax(Object.assign({ ...outsource.employeeAudit, data: params }, options)),
  //外包商列表 不分页
  outsourceList: (params, options) => {
    return $ajax(Object.assign({ ...outsource.outsourceList, data: params }, options))
  }
}
