// import { OrgTypeList } from "@/utils/orgTypeUtils";
import { foundation } from '@/config/apis'
import {
  filingReviewStatus,
  filingClientSource,
  regular_zw_yw_sz_fh,
  regular_yw_sz,
  regular_mobile,
  str_rule1,
  str_rule3,
  str_rule4,
  identification,
  sex
  // regular_yw_sz_kh_dg,
  // regular_yw_sz,
  // regular_yw_sz_dg
} from '@/utils/dataDict.js'
import store from '@/store'
// 备案列表-表格搜索条件-表单项描述
export const searchTitle = [
  {
    type: 'input',
    // label: "姓名",
    noLabel: true,
    prop: 'name',
    inputW: '100%',
    width: '200px',
    // maxlength: 20,
    placeholder: '请输入事项类型名称',
    clearable: true
  }
  // {
  //   type: "input",
  //   // label: "姓名",
  //   noLabel: true,
  //   prop: "serviceProviderName",
  //   inputW: '100%',
  //   width: "200px",
  //   // maxlength: 20,
  //   placeholder: "请输入服务商",
  //   clearable: true
  // },
  // {
  //   type: "select",
  //   // label: "来源",
  //   noLabel: true,
  //   prop: "source",
  //   inputW: '100%',
  //   width: "200px",
  //   placeholder: "请选择来源",
  //   options: filingClientSource,
  //   format: ''
  // },
  // {
  //   type: "select",
  //   // label: "来源",
  //   noLabel: true,
  //   prop: "status",
  //   inputW: '100%',
  //   width: "200px",
  //   placeholder: "请选择审核状态",
  //   options: filingReviewStatus,
  //   format: ''
  // },
  // {
  //   type: "switch",
  //   label: "包含辖内",
  //   labelN: true,
  //   noLabel: false,
  //   labelW: '60px',
  //   inputW: '60px',
  //   className: 'contains-jurisdiction',
  //   prop: "containsJurisdiction",
  //   activeValue: true,
  //   inactiveValue: false,
  //   width: '200px',
  //   eventName: "jurisdictionChange"
  // }
]
// 列表-表格项描述
export const tableTitle = [
  { label: '类型名称', prop: 'name', width: '140px', setHeader: true },
  { label: '描述', prop: 'memo', width: '160px', setHeader: true },
  { label: '是否启用', prop: 'status', width: '120px', slot: true, setHeader: true },
  { label: '操作', prop: 'operations', slot: true, width: 80, fixed: 'right', setHeader: true }
]
export const detailTitle = [
  {
    // isShowName: "step",
    // isShowVal: 0,
    type: 'input',
    label: '类型名称',
    placeholder: '请输入事项类型名称',
    prop: 'name',
    labelW: '90px',
    width: '100%',
    inputW: '90%',
    maxlength: 30,
    clearable: true,
    disabled: true,
    showWordLimit: true
  },
  {
    // isShowName: "step",
    // isShowVal: 0,
    type: 'textarea',
    label: '描述',
    placeholder: '请输入描述',
    clearable: true,
    prop: 'memo',
    labelW: '90px',
    width: '100%',
    inputW: '90%',
    maxlength: 120,
    disabled: true,
    showWordLimit: true
    // popperAppendToBody: true,
    // options: []
  }
  // {
  //   type: 'view',
  //   label: '服务商',
  //   prop: 'externalProviderName',
  //   options: [],
  //   fromat: ''
  // },
  // {
  //   type: 'view',
  //   label: '身份证号',
  //   prop: 'idNo'
  // },
  // {
  //   type: 'view',
  //   label: '姓名',
  //   prop: 'externalUserName'
  // },
  // {
  //   type: 'view',
  //   label: '性别',
  //   prop: 'sex'
  // },
  // {
  //   type: 'view',
  //   label: '手机号',
  //   prop: 'phone'
  // },
  // {
  //   type: 'view',
  //   label: '角色',
  //   prop: 'post'
  // },
  // {
  //   type: 'slot',
  //   label: '人脸照片',
  //   prop: 'faceImageUrl'
  // },
  // {
  //   type: 'slot',
  //   label: '身份证人像面',
  //   prop: 'idPositive'
  // },
  // {
  //   type: 'slot',
  //   label: '身份证国徽面',
  //   prop: 'idReverse'
  // },
  // {
  //   type: 'slot',
  //   label: '附件',
  //   prop: 'files',
  //   width: '100%',
  // }
]
export const editTitle = [
  // {
  //   isShowName: "isShowTitle",
  //   isShowVal: true,
  //   type: "title",
  //   text: "添加机构",
  //   clearable: true
  // },
  {
    // isShowName: "step",
    // isShowVal: 0,
    type: 'input',
    label: '类型名称',
    placeholder: '请输入事项类型名称',
    prop: 'name',
    labelW: '90px',
    width: '100%',
    inputW: '90%',
    maxlength: 30,
    clearable: true,
    showWordLimit: true
  },
  {
    //isShowName: "step",
    // isShowVal: 0,
    type: 'textarea',
    label: '描述',
    placeholder: '请输入描述',
    clearable: true,
    prop: 'memo',
    labelW: '90px',
    width: '100%',
    inputW: '90%',
    maxlength: 120,
    showWordLimit: true
    // popperAppendToBody: true,
    // options: []
  }
  // {
  //   isShowName: "step",
  //   isShowVal: 0,
  //   type: "input",
  //   label: "身份证号",
  //   placeholder: "请输入身份证号",
  //   labelW: '90px',
  //   clearable: true,
  //   prop: "idNo",
  //   showWordLimit: true,
  //   maxlength: 18,
  //   width: "100%",
  //   inputW: '90%',
  //   inputHandler(formData, item) {
  //     const regex = /^[a-zA-Z0-9]+$/; // 仅限制输入英文字母和数字
  //     if (!regex.test(formData[item.prop])) {
  //       // 如果输入的值包含其他字符，则替换为只包含英文字母和数字的字符串
  //       formData[item.prop] = formData[item.prop].replace(/[^a-zA-Z0-9]/g, "");
  //     }
  //   },
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: "input",
  //   label: "姓名",
  //   placeholder: "请输入姓名",
  //   clearable: true,
  //   prop: "externalUserName",
  //   showWordLimit: true,
  //   maxlength: 30,
  //   minlength: 2,
  //   width: "100%",
  //   inputW: '90%',
  //   inputHandler(formData, item) {
  //     // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
  //     const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
  //     if (!regex.test(formData[item.prop])) {
  //       // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
  //       formData[item.prop] = formData[item.prop].replace(
  //         // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
  //         /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
  //         ""
  //       );
  //     }
  //   },
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: 'radio',
  //   label: '性别',
  //   placeholder: '请选择性别',
  //   width: "100%",
  //   inputW: '90%',
  //   prop: 'sex',
  //   options: sex,
  //   format: ''
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: 'input',
  //   label: '手机号',
  //   placeholder: '请输入手机号',
  //   prop: 'phone',
  //   clearable: true,
  //   maxlength: 11,
  //   showWordLimit: true,
  //   width: "100%",
  //   inputW: '90%',
  //   inputHandler(formData, item) {
  //     const regex = /^[0-9]+$/; // 仅限制输入数字
  //     if (!regex.test(formData[item.prop])) {
  //       // 如果输入的值包含其他字符，则替换为只包含数字的字符串
  //       formData[item.prop] = formData[item.prop].replace(/[^0-9]/g, "");
  //     }
  //   },
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: "input",
  //   text: "请输入角色",
  //   label: "角色",
  //   clearable: true,
  //   prop: "post",
  //   showWordLimit: true,
  //   maxlength: 30,
  //   minlength: 2,
  //   width: "100%",
  //   inputW: '90%',
  //   inputHandler(formData, item) {
  //     // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
  //     // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
  //     const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
  //     if (!regex.test(formData[item.prop])) {
  //       // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
  //       formData[item.prop] = formData[item.prop].replace(
  //         // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
  //         // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
  //         /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
  //         ""
  //       );
  //     }
  //   },
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: 'uploadImage1',
  //   label: '人脸照片',
  //   prop: 'faceImageUrl',
  //   width: "100%",
  //   inputW: '90%',
  //   action: `/api/${foundation.uploadFile.url}`,
  //   autoUpload: true,
  //   showFileList: true,
  //   name: 'file',
  //   limit: 1,
  //   accept: '.png,.jpg',
  //   eventName: 'faceImageUrl',
  //   multiple: true,
  //   tipsText:
  //     '图片格式支持jpg/png，文件小于3M',
  //   fileMaxSize: 3,
  //   // btnShow: true,
  //   fileList: [],
  //   successCode: 0,
  //   headers: {
  //     'Tenant-Id': store.getters.tenantId,
  //     'token': store.getters.token,
  //   }
  //   // fileMaxSize: 5,
  //   // tips: '仅支持上传jar格式文件'
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: 'uploadImage1',
  //   label: '身份证人像面',
  //   prop: 'idPositive',
  //   width: "100%",
  //   inputW: '90%',
  //   action: `/api/${foundation.uploadFile.url}`,
  //   autoUpload: true,
  //   showFileList: true,
  //   name: 'file',
  //   limit: 1,
  //   accept: '.png,.jpg',
  //   eventName: 'idPositive',
  //   multiple: true,
  //   tipsText:
  //     '图片格式支持jpg/png，文件小于3M',
  //   fileMaxSize: 3,
  //   // btnShow: true,
  //   fileList: [],
  //   successCode: 0,
  //   headers: {
  //     'Tenant-Id': store.getters.tenantId,
  //     'token': store.getters.token,
  //   }
  //   // fileMaxSize: 5,
  //   // tips: '仅支持上传jar格式文件'
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: 'uploadImage1',
  //   label: '身份证国徽面',
  //   prop: 'idReverse',
  //   width: "100%",
  //   inputW: '90%',
  //   action: `/api/${foundation.uploadFile.url}`,
  //   autoUpload: true,
  //   showFileList: true,
  //   name: 'file',
  //   limit: 1,
  //   accept: '.png,.jpg',
  //   eventName: 'idReverse',
  //   multiple: true,
  //   tipsText:
  //     '图片格式支持jpg/png，文件小于3M',
  //   fileMaxSize: 3,
  //   // btnShow: true,
  //   fileList: [],
  //   successCode: 0,
  //   headers: {
  //     'Tenant-Id': store.getters.tenantId,
  //     'token': store.getters.token,
  //   }
  //   // fileMaxSize: 5,
  //   // tips: '仅支持上传jar格式文件'
  // },
  // {
  //   isShowName: "step",
  //   isShowVal: 1,
  //   type: "slot",
  //   label: "附件",
  //   text: "附件列表",
  //   width: "100%",
  //   inputW: '90%',
  //   prop: "files",
  // },
]
export const editRules = {
  name: [
    { required: true, message: '请输入事项类型名称', trigger: 'blur' },
    { min: 2, max: 30, message: '事项类型名称必须在2到30个字符之间', trigger: 'blur' }
  ]
  // memo: [
  //   { required: true, message: '请输入描述', trigger: 'blur' },
  // ],
  // idNo: [
  //   { required: true, message: '请输入身份证号', trigger: 'blur' },
  //   {
  //     validator(rule, value, callback) {
  //       if (identification.test(value) || !value) return callback();
  //       callback(new Error('请输入正确格式身份证号'));
  //     },
  //     trigger: 'change'
  //   }
  // ],
  // externalUserName: [
  //   { required: true, message: '请输入姓名', trigger: 'blur' },
  //   {
  //     validator(rule, value, callback) {
  //       if (str_rule3.test(value) || !value) return callback();
  //       callback(new Error('仅支持中英文、数字、符号，长度限制2~30个字符'));
  //     },
  //     trigger: 'change'
  //   }
  // ],
  // sex: [
  //   { required: true, message: '请选择性别', trigger: 'blur' },
  // ],
  // phone: [
  //   { required: true, message: '请输入手机号', trigger: 'blur' },
  //   {
  //     validator(rule, value, callback) {
  //       if (regular_mobile.test(value) || !value) return callback();
  //       callback(new Error('请输入正确格式手机号'));
  //     },
  //     trigger: 'change'
  //   }
  // ],
  // post: [
  //   { required: true, message: '请输入角色', trigger: 'blur' },
  //   {
  //     validator(rule, value, callback) {
  //       if (str_rule3.test(value) || !value) return callback();
  //       callback(new Error('仅支持中英文、数字、符号，长度限制2~30个字符'));
  //     },
  //     trigger: 'change'
  //   }
  // ],
  // faceImageUrl: [{ required: true, message: '请上传人脸照片', trigger: 'blur' }],
  // idPositive: [{ required: true, message: '请上传身份证人像面', trigger: 'blur' }],
  // idReverse: [{ required: true, message: '身份证国徽面', trigger: 'blur' }],
  // files: {
  //   validator: (rule, value, callback) => {
  //     value.forEach((file, index) => {
  //       if (str_rule3.test(file.fileName) || !file.fileName) return callback();
  //       callback(new Error('仅支持中英文、数字、符号，长度限制2~30个字符'));
  //       // if (!file.fileName || file.fileName.trim() === '') {
  //       //   return callback(new Error(`第 ${index + 1} 个文件名不能为空`));
  //       // }
  //     });
  //     callback();
  //   },
  //   trigger: 'blur'
  // }
}

// 证件名校验规则
export const showNameRules = [
  {
    validator(rule, value, callback) {
      if (str_rule3.test(value) || !value) {
        return callback()
      }
      callback(new Error('仅支持中英文、数字、符号，长度限制2~30个字符'))
    },
    trigger: 'blur'
  }
]
