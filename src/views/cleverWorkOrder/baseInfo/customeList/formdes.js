// import { OrgTypeList } from "@/utils/orgTypeUtils";
import { foundation } from '@/config/apis'
import {
  regular_zw_yw_sz_fh,
  regular_yw_sz,
  regular_mobile,
  str_rule1,
  str_rule2,
  str_rule3,
  str_rule4,
  regular_yw_sz_fh2,
  regular_yw_sz_fh,
  sex,
  isThisSysAirport
  // regular_yw_sz_kh_dg,
  // regular_yw_sz,
  // regular_yw_sz_dg
} from '@/utils/dataDict.js'
import store from "@/store"
// 客户机构-表格项描述
export const orgTableTitle = [
  { label: '机构名称', prop: 'orgName', width: '140px', setHeader: true },
  { label: '上级机构', prop: 'parentOrgName', width: '160px', setHeader: true },
  { label: '机构类型', prop: 'orgTypeName', width: '160px', setHeader: true },
  { label: '负责人', prop: 'director', width: '120px', setHeader: true },
  { label: '手机号', prop: 'contactTel', width: '120px', setHeader: true },
  { label: '同步状态', prop: 'syncStatus', width: '120px', slot: true, setHeader: true }
]
// 客户列表-表格项描述
export const tableTitle = [
  { label: '客户名称', prop: 'name', width: '140px', setHeader: true },
  { label: '统一社会信用代码', prop: 'creditCode', width: '160px', setHeader: true },
  { label: '客户类型', prop: 'industryTypeName', width: '160px', setHeader: true },
  { label: '联系人', prop: 'contactPerson', width: '120px', setHeader: true },
  { label: '手机号', prop: 'contactTel', width: '120px', setHeader: true },
  { label: '邮箱', prop: 'contactEmail', width: '120px', setHeader: true },
  { label: '所在位置', prop: 'locationStr', width: '120px', setHeader: true },
  { label: '详细地址', prop: 'addressStr', width: '120px', setHeader: true },
  { label: '备注', prop: 'remark', width: '120px', setHeader: true },
  { label: '是否本系统租户', prop: 'tenantStr', width: '160px', setHeader: true },
  { label: '操作', prop: 'operations', slot: true, width: 60, fixed: 'right', setHeader: true }
]
export const detailTitle = [
  {
    type: 'slot',
    label: '选择机构',
    prop: 'orgId'
  },
  {
    type: 'view',
    label: '客户',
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
  {
    type: 'input',
    label: '客户名称',
    placeholder: '请输入客户名称',
    showWordLimit: true,
    maxlength: 30,
    minlength: 2,
    prop: 'name',
    labelW: '90px',
    width: '100%',
    inputW: '100%',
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
    labelW: '90px',
    width: '100%',
    inputW: '100%',
    // popperAppendToBody: true,
    options: [],
    inputHandler(formData, item) {
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}]+$/u; // 仅限制输入中文、英文、数字、特殊符号
      // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
      const regex = /^[a-zA-Z0-9_\-@()]+$/; // 仅支持英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(formData[item.prop])) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        formData[item.prop] = formData[item.prop].replace(
          // /[^\u4e00-\u9fa5a-zA-Z0-9\p{P}]/gu, // 仅限制输入中文、英文、数字、特殊符号
          // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
          /[^a-zA-Z0-9_\-@()]/g,
          ""
        );
      }
    },
  },
  {
    type: 'uploadImage1',
    label: '营业执照',
    prop: 'businessLicense',
    width: '100%',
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
    labelW: '90px',
    headers: {
      'Tenant-Id': store.getters.tenantId,
      token: store.getters.token
    }
    // fileMaxSize: 5,
    // tips: '仅支持上传jar格式文件'
  },
  {
    type: 'select',
    label: '客户类型',
    placeholder: '请选择客户类型',
    width: '100%',
    prop: 'industryTypeCode',
    clearable: true,
    options: [],
    popperAppendToBody: true,
    inputW: '100%',
    labelW: '90px',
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
    labelW: '90px',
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
    width: '100%',
    inputW: '100%',
    labelW: '90px',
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
    width: '100%',
    inputW: '100%',
    labelW: '90px',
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
    labelW: '90px',
    width: '100%'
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
    labelW: '90px',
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
    inputW: '100%',
    labelW: '90px',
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
  industryTypeCode: [{ required: true, message: '请选择客户类型', trigger: 'blur' }],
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
  // certificates: {
  //   validator: (rule, value, callback) => {
  //     value.forEach((file, index) => {
  //       if (str_rule1.test(file.certificateName) || !file.certificateName) {
  //         return callback()
  //       } else {
  //         callback(new Error('证书名称仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号()）'));
  //       }
  //       if (str_rule1.test(file.certificateCode) || !file.certificateCode) return callback();

  //       // if (!file.fileName || file.fileName.trim() === '') {
  //       //   return callback(new Error(`第 ${index + 1} 个文件名不能为空`));
  //       // }
  //     });
  //     callback();
  //   },
  //   trigger: 'blur'
  // }
  //   orgName: [
  //     { required: true, message: "请输入机构名称", trigger: "blur" },
  //     {
  //       validator: function(rule, value, callback) {
  //         if (regular_zw_yw_sz_fh.test(value) || !value) return callback();
  //         callback(new Error("仅限输入中文、英文、数字、符号"));
  //       },
  //       trigger: "change"
  //     }
  //   ],
  //   orgCode: [
  //     { required: true, message: "请输入机构代码", trigger: "blur" },
  //     {
  //       validator: function(rule, value, callback) {
  //         if (regular_yw_sz_dg.test(value) || !value) return callback();
  //         callback(new Error("仅限输入英文、数字、短杠"));
  //       },
  //       trigger: "change"
  //     }
  //   ],
  //   orgType: [{ required: true, message: "请选择机构类型", trigger: "blur" }],
  //   parentOrgId: [{ required: true, message: "请选择父级机构", trigger: "blur" }],
  //   location: [{ required: true, message: "请选择所在位置", trigger: "blur" }],
  //   address: [
  //     { required: true, message: "请输入详细地址", trigger: "blur" },
  //     {
  //       validator: function(rule, value, callback) {
  //         if (regular_zw_yw_sz_fh.test(value) || !value) return callback();
  //         callback(new Error("仅限输入中文、英文、数字、符号"));
  //       },
  //       trigger: "change"
  //     }
  //   ],
  //   director: [
  //     { required: true, message: "请输入负责人", trigger: "blur" },
  //     {
  //       validator: function(rule, value, callback) {
  //         if (regular_zw_yw_sz_fh.test(value) || !value) return callback();
  //         callback(new Error("仅限输入中文、英文、数字、符号"));
  //       },
  //       trigger: "change"
  //     }
  //   ],
  //   contactTel: [
  //     { required: true, message: "请输入联系电话", trigger: "blur" },
  //     {
  //       validator: function(rule, value, callback) {
  //         if (regular_yw_sz_kh_dg.test(value) || !value) return callback();
  //         callback(new Error("仅限输入英文、数字、括号、短杠"));
  //       },
  //       trigger: "change"
  //     }
  //   ]
}
