import { foundation } from '@/config/apis'
import {
  regular_zw_yw_sz_fh,
  regular_yw_sz,
  regular_mobile,
  str_rule1,
  str_rule2,
  str_rule3,
  str_rule4,
  regular_yw_sz_fh,
  regular_yw_sz_fh2,
  sex,
  isThisSysAirport
  // regular_yw_sz_kh_dg,
  // regular_yw_sz,
  // regular_yw_sz_dg
} from '@/utils/dataDict.js'
import store from "@/store"
export const tableRules = [
  { label: '网点名称', prop: 'name', width: '180px', fixed: 'left' },
  { label: '上级网点', prop: 'parentName', width: 120 },
  { label: '网点类型', prop: 'type', width: 120, slot: true },
  { label: '联系人', prop: 'contact', width: 120 },
  { label: '联系电话', prop: 'contactTel', width: 120 },
  { label: '详细地址', prop: 'address', width: 120, slot: true }
]

export const editTitle = [
  {
    type: 'input',
    label: '客户名称',
    placeholder: '请输入客户名称',
    showWordLimit: true,
    maxlength: 30,
    minlength: 2,
    prop: 'name',
    width: '50%',
    clearable: true,
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/ // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ''
        )
      }
    }
  },
  {
    type: 'input',
    label: '信用代码',
    placeholder: '请输入统一社会信用代码',
    clearable: true,
    prop: 'creditCode',
    showWordLimit: true,
    maxlength: 64,
    minlength: 4,
    width: '50%',
    // popperAppendToBody: true,
    options: [],
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[a-zA-Z0-9_\-@()]+$/ // 仅支持英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^a-zA-Z0-9_\-@()]/g,
          ''
        )
      }
    }
  },
  {
    type: 'uploadImage1',
    label: '营业执照',
    prop: 'businessLicense',
    width: '50%',
    action: `/api/${foundation.uploadFile.url}`,
    autoUpload: true,
    showFileList: true,
    name: 'file',
    limit: 1,
    accept: '.png,.jpg',
    eventName: 'business',
    multiple: true,
    tipsText: '图片格式支持jpg/png，文件小于3M',
    fileMaxSize: 3,
    // btnShow: true,
    fileList: [],
    successCode: 0,
    headers: {
      'Tenant-Id': store.getters.tenantId,
      token: store.getters.token
    }
    // fileMaxSize: 5,
    // tips: '仅支持上传jar格式文件'
  },
  {
    type: 'slot',
    label: '证件列表',
    width: '50%',
    prop: 'certificates'
  },
  {
    type: 'select',
    label: '行业类型',
    placeholder: '请选择行业类型',
    width: '50%',
    prop: 'industryTypeCode',
    clearable: true,
    options: [],
    popperAppendToBody: true,
    format: ''
  },
  {
    type: 'input',
    label: '负责人',
    placeholder: '请输入负责人',
    prop: 'contactPerson',
    clearable: true,
    maxlength: 30,
    showWordLimit: true,
    width: '50%',
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ""
        );
      }
    },
  },
  {
    type: 'input',
    label: '手机号',
    placeholder: '请输入手机号',
    prop: 'contactTel',
    clearable: true,
    maxlength: 11,
    showWordLimit: true,
    width: '50%',
    inputHandler(formData, item) {
      const regex = /^[0-9]+$/; // 仅限制输入数字
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含数字的字符串
        formData[item.prop] = formData[item.prop].replace(/[^0-9]/g, "");
      }
    }
  },
  {
    type: 'input',
    label: '邮箱',
    placeholder: '请输入邮箱',
    prop: 'contactEmail',
    clearable: true,
    maxlength: 30,
    showWordLimit: true,
    width: '50%',
    inputHandler(formData, item) {
      const regex = /^[a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/; // 包含英文、数字、所有标点符号以及所有其他符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u;
      if (!regex.test(formData[item.prop])) {
        formData[item.prop] = formData[item.prop].replace(
          /[^a-zA-Z0-9.,;:'"?!@#$%^&*()_+=\-[\]{}<>\/\\|`~]/g,// 包含英文、数字、所有标点符号以及所有其他符号
          ''
        );
      }
    }
  },
  {
    type: 'slot',
    label: '所在位置',
    placeholder: '请选择所在位置',
    prop: 'areaCodeList',
    clearable: true,
    width: '50%'
  },
  {
    type: 'textarea',
    label: '详细地址',
    placeholder: '请输入详细地址',
    prop: 'address',
    clearable: true,
    maxlength: 120,
    showWordLimit: true,
    width: '50%',
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/ // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ''
        )
      }
    }
  },
  {
    type: 'textarea',
    label: '备注',
    placeholder: '请输入备注',
    prop: 'memo',
    clearable: true,
    maxlength: 120,
    showWordLimit: true,
    width: '50%',
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/ // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ''
        )
      }
    }
  }
]
export const editRules = {
  name: [
    { required: true, message: '请输入客户名称', trigger: 'blur' },
    {
      validator(rule, value, callback) {
        if (str_rule3.test(value) || !value) return callback()
        callback(
          new Error(
            '仅支持中英文、数字、符号，长度限制2~30个字符'
          )
        )
      },
      trigger: 'change'
    }
  ],
  creditCode: [
    { required: true, message: '请输入统一社会信用代码', trigger: 'blur' },
    {
      validator(rule, value, callback) {
        if (str_rule4.test(value) || !value) return callback()
        callback(new Error('仅支持英文、数字、符号，长度限制4~64个字符'))
      },
      trigger: 'change'
    }
  ],
  businessLicense: [{ required: true, message: '请上传营业执照', trigger: 'blur' }],
  industryTypeCode: [{ required: true, message: '请选择行业类型', trigger: 'blur' }],
  contactPerson: [
    {
      validator(rule, value, callback) {
        if (str_rule1.test(value) || !value) return callback()
        callback(new Error('仅支持中英文、数字、符号'))
      },
      trigger: 'change'
    }
  ],
  contactTel: [
    {
      validator(rule, value, callback) {
        if (regular_mobile.test(value) || !value) return callback()
        callback(new Error('请输入正确格式手机号!'))
      },
      trigger: 'change'
    }
  ],
  contactEmail: [
    {
      validator(rule, value, callback) {
        if (regular_yw_sz_fh2.test(value) || !value) return callback()
        callback(new Error('仅限输入英文、数字、符号'))
      },
      trigger: 'change'
    }
  ],
  areaCodeList: [{ required: true, message: '请选择所在位置', trigger: 'blur' }],
  address: [
    {
      validator(rule, value, callback) {
        if (str_rule1.test(value) || !value) return callback()
        callback(new Error('仅限输入中英文、数字、符号'))
      },
      trigger: 'change'
    }
  ],
  memo: [
    {
      validator(rule, value, callback) {
        if (str_rule1.test(value) || !value) return callback()
        callback(new Error('仅限输入中英文、数字、符号'))
      },
      trigger: 'change'
    }
  ]
}
