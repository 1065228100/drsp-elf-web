// import { OrgTypeList } from "@/utils/orgTypeUtils";
import { foundation } from '@/config/apis'
import {
  regular_zw_yw_sz_fh,
  regular_zw_yw_sz_fh2,
  regular_yw_sz,
  regular_yw_sz_fh2,
  regular_mobile,
  str_rule1,
  str_rule2,
  str_rule3,
  str_rule4,
  regular_yw_sz_fh,
  sex,
  isThisSysAirport
  // regular_yw_sz_kh_dg,
  // regular_yw_sz,
  // regular_yw_sz_dg
} from '@/utils/dataDict.js'
import store from '@/store'
// 服务商机构-表格搜索条件-表单项描述
export const orgSearchTitle = [
  {
    type: 'input',
    // label: "姓名",
    noLabel: true,
    prop: 'orgName',
    width: '200px',
    inputW: '100%',
    // maxlength: 20,
    placeholder: '请输入机构名称',
    clearable: true
  },
  {
    type: 'select',
    // label: "姓名",
    noLabel: true,
    prop: 'orgType',
    width: '200px',
    inputW: '100%',
    // maxlength: 20,
    placeholder: '请选择机构类型',
    clearable: true
  },
  {
    type: 'select',
    // label: "来源",
    noLabel: true,
    prop: 'syncStatus',
    inputW: '100%',
    width: '200px',
    placeholder: '请选择同步状态',
    options: [
      {
        label: '未同步',
        data: false
      },
      {
        label: '已同步',
        data: true
      }
    ],
    format: ''
  }
]
// 备案列表-表格搜索条件-表单项描述
export const searchTitle = [
  {
    type: 'input',
    noLabel: true,
    prop: 'name',
    inputW: '100%',
    width: '200px',
    placeholder: '请选择服务商',
    clearable: true
  },
  {
    type: 'select',
    noLabel: true,
    inputW: '100%',
    prop: 'enterpriseTypeCode',
    width: '200px',
    placeholder: '请选择企业类型',
    clearable: true
  },
  {
    type: 'select',
    noLabel: true,
    inputW: '100%',
    prop: 'industryTypeCode',
    width: '200px',
    placeholder: '请选择行业类型',
    clearable: true
  }
  // {
  //   type: "select",
  //   noLabel: true,
  //   inputW: '100%',
  //   prop: "tenant",
  //   width: '200px',
  //   placeholder: "请选择是否本系统租户",
  //   options: isThisSysAirport,
  //   format: ''
  // },
]

// 服务商机构-表格项描述
export const orgTableTitle = [
  { label: '机构名称', prop: 'orgName', width: '140px', setHeader: true },
  { label: '上级机构', prop: 'parentOrgName', width: '160px', setHeader: true },
  { label: '机构类型', prop: 'orgTypeName', width: '160px', setHeader: true },
  { label: '负责人', prop: 'director', width: '120px', setHeader: true },
  { label: '手机号', prop: 'contactTel', width: '120px', setHeader: true },
  { label: '同步状态', prop: 'syncStatus', width: '120px', slot: true, setHeader: true }
]
// 服务商列表-表格项描述
export const tableTitle = [
  { label: '服务商', prop: 'name', width: '140px', setHeader: true },
  { label: '统一社会信用代码', prop: 'creditCode', width: '160px', setHeader: true },
  { label: '企业类型', prop: 'enterpriseTypeName', width: '160px', setHeader: true },
  { label: '行业类型', prop: 'industryTypeName', width: '160px', setHeader: true },
  { label: '负责人', prop: 'contactPerson', width: '120px', setHeader: true },
  { label: '手机号', prop: 'contactTel', width: '120px', setHeader: true },
  { label: '邮箱', prop: 'contactEmail', width: '120px', setHeader: true },
  { label: '所在位置', prop: 'locationStr', width: '120px', setHeader: true },
  { label: '详细地址', prop: 'addressStr', width: '120px', showOverflowTooltip: true, setHeader: true },
  { label: '备注', prop: 'remark', width: '120px', showOverflowTooltip: true, setHeader: true },
  { label: '是否本系统租户', prop: 'tenantStr', width: '130px', setHeader: true },
  { label: '操作', prop: 'operations', slot: true, width: 80, fixed: 'right', setHeader: true }
  // { label: '是否本系统租户', prop: 'tenant', width: '120px', slot: true, setHeader: true },
  // { label: '项目单号', prop: 'orderNo', width: 200, slot: true, disabeldSetHeader: true },
  // { label: '项目名称', prop: 'name', width: 150, showOverflowTooltip: true, setHeader: true },
  // { label: '合同方', prop: 'customerName', width: 110, showOverflowTooltip: true, setHeader: true },
  // { label: '巡检内容', prop: 'templateName', slot: true, width: 150, showOverflowTooltip: true, setHeader: true },
  // { label: '巡检类型', prop: 'frequencyDesc', width: 150, setHeader: true },
  // { label: '巡检任务', prop: 'taskOverview', slot: true, width: 150, showOverflowTooltip: true, setHeader: true },
  // { label: '完成进度', prop: 'progressDesc', width: 200, slot: true, setHeader: true },
  // { label: '项目状态', prop: 'statusDesc', width: 100, slot: true, setHeader: true },
  // { label: '合同开始时间', prop: 'beginTimeDesc', width: 120, setHeader: true },
  // { label: '合同结束时间', prop: 'endTimeDesc', width: 120, setHeader: true },
  // { label: '终止时间', prop: 'finishTimeDesc', width: 120, setHeader: true },
  // { label: '创建时间', prop: 'createTimeDesc', width: 120, setHeader: true }
]
export const detailTitle = [
  {
    type: 'slot',
    label: '选择机构',
    prop: 'orgId'
  },
  {
    type: 'view',
    label: '服务商',
    prop: 'externalProviderId',
    options: [],
    fromat: ''
  },
  {
    type: 'view',
    label: '身份证号',
    prop: 'idNo'
  },
  {
    type: 'view',
    label: '姓名',
    prop: 'externalUserName'
  },
  {
    type: 'view',
    label: '性别',
    prop: 'sex'
  },
  {
    type: 'view',
    label: '手机号',
    prop: 'phone'
  },
  {
    type: 'view',
    label: '角色',
    prop: 'post'
  },
  {
    type: 'slot',
    label: '人脸照片',
    prop: 'faceImageUrl'
  },
  {
    type: 'slot',
    label: '身份证人像面',
    prop: 'idPositive'
  },
  {
    type: 'slot',
    label: '身份证国徽面',
    prop: 'idReverse'
  },
  {
    type: 'slot',
    label: '附件',
    prop: 'files'
  }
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
    type: 'input',
    label: '服务商',
    placeholder: '请输入服务商',
    showWordLimit: true,
    maxlength: 30,
    minlength: 2,
    prop: 'name',
    width: '100%',
    inputW: '100%',
    clearable: true,
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/ // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
        formData[item.prop] = formData[item.prop].replace(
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
    width: '100%',
    inputW: '100%',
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
    width: '100%',
    inputW: '100%',
    action: `/api/${foundation.uploadFile.url}`,
    autoUpload: true,
    showFileList: true,
    name: 'file',
    limit: 1,
    accept: '.png,.jpg',
    eventName: 'business',
    multiple: false,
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
    width: '100%',
    inputW: '100%',
    prop: 'certificates'
  },
  // {
  //   type: 'select',
  //   label: '企业类型',
  //   placeholder: '请选择行业类型',
  //   width: "100%",
  //   inputW: '100%',
  //   prop: 'enterpriseTypeCode',
  //   clearable: true,
  //   options: [],
  //   popperAppendToBody: true,
  //   format: ''
  // },
  {
    type: 'select',
    label: '行业类型',
    placeholder: '请选择行业类型',
    width: '100%',
    inputW: '100%',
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
    width: '100%',
    inputW: '100%',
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
    label: '手机号',
    placeholder: '请输入手机号',
    prop: 'contactTel',
    clearable: true,
    maxlength: 11,
    showWordLimit: true,
    width: '100%',
    inputW: '100%',
    inputHandler(formData, item) {
      const regex = /^[0-9]+$/ // 仅限制输入数字
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含数字的字符串
        formData[item.prop] = formData[item.prop].replace(/[^0-9]/g, '')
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
    width: '100%',
    inputW: '100%',
    inputHandler(formData, item) {
      const regex = /^[a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/ // 包含英文、数字、所有标点符号以及所有其他符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u;
      if (!regex.test(formData[item.prop])) {
        formData[item.prop] = formData[item.prop].replace(
          /[^a-zA-Z0-9.,;:'"?!@#$%^&*()_+=\-[\]{}<>\/\\|`~]/g, // 包含英文、数字、所有标点符号以及所有其他符号
          ''
        )
      }
    }
  },
  {
    type: 'slot',
    label: '所在位置',
    placeholder: '请选择所在位置',
    prop: 'areaCodeList',
    clearable: true,
    width: '100%',
    inputW: '100%'
  },
  {
    type: 'textarea',
    label: '详细地址',
    placeholder: '请输入详细地址',
    prop: 'address',
    clearable: true,
    maxlength: 120,
    showWordLimit: true,
    width: '100%',
    inputW: '100%',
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
    width: '100%',
    inputW: '100%'
    // inputHandler(formData, item) {
    //   // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
    //   // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
    //   const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
    //   if (!regex.test(formData[item.prop])) {
    //     // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
    //     formData[item.prop] = formData[item.prop].replace(
    //       // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
    //       // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
    //       /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
    //       ""
    //     );
    //   }
    // },
  }
]
export const editRules = {
  name: [
    { required: true, message: '请输入服务商', trigger: 'blur' },
    {
      validator(rule, value, callback) {
        if (str_rule3.test(value) || !value) return callback()
        callback(new Error('仅支持中英文、数字、符号，长度限制2~30个字符'))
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
  ]
  // memo: [{
  //   validator(rule, value, callback) {
  //     if (str_rule1.test(value) || !value) return callback();
  //     callback(new Error('仅限输入中英文、数字、符号'));
  //   },
  //   trigger: 'change'
  // }],
  // certificates: [
  //   { required: true, message: "请添加证件", trigger: "blur" },
  // {
  //   validator: (rule, value, callback) => {
  //     if (!value || value.length === 0) {
  //       callback(new Error('请添加证件'));
  //     }
  //     value.forEach((file, index) => {
  //       console.log('certificates-validator-file', file)
  //       // if (str_rule1.test(file.certificateName) || !file.certificateName) {
  //       //   return callback()
  //       // } else {
  //         callback(new Error('仅限输入中英文、数字、符号，长度限制2~30个字符'));
  //       // }
  //       // if (str_rule1.test(file.certificateCode) || !file.certificateCode) return callback();
  //     });
  //   // callback();
  //   },
  //   trigger: 'blur'
  // }
  // ]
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
// 证件号校验规则
export const showNoRules = [
  {
    validator(rule, value, callback) {
      if (regular_zw_yw_sz_fh2.test(value) || !value) {
        return callback()
      }
      callback(new Error('仅支持中英文、数字、符号'))
    },
    trigger: 'blur'
  }
]
