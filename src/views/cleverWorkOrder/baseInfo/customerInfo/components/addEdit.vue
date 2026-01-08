<template>
  <div class="dish-type-wrap">
    <form-content ref="formInfo" :formTitle="infoFormTitle" :formData="infoFormData" :fromRule="infoFormRules"
      formLabelWidth="80px"
      @fileSuccess_business="(res, file, fileList) => { return fileSuccess('businessLicense', res, file, fileList) }"
      @fileError_business="fileError"
      @fileRemove_business="(file, fileList) => { return fileRemove1('businessLicense', file, fileList) }">
      <!-- 位置 -->
      <template slot="areaCodeList">
        <AreaSelection v-if="getSystemInfoOk" :data.sync="infoFormData.areaCodeList"></AreaSelection>
      </template>
    </form-content>
    <el-image-viewer v-if="showViewer" :on-close="() => { showViewer = false }" :url-list="showImgList" />
  </div>
</template>

<script>
import { editTitle, editRules } from '../../customeList/formdes.js'
import { foundation } from '@/config/apis'
import ApiFilingApply from '@/apis/filingApply'
import { isThisSysAirport, ADD, EDIT, DETAIL } from '@/utils/dataDict.js'
import ApiServiceProvider from '@/apis/serviceProvider'
import AreaSelection from '@/components/areaSelection/newIndex'
import ApiCustomerServiceProvider from '@/apis/customerServiceProvider'
import store from "@/store"
export default {
  props: {
    id: [Number, String], // 编辑信息
    infoType: Number // 编辑类型
  },
  watch: {
    // 'info': {
    // 	deep: true,
    // 	immediate: true,
    // 	handler(newV) {
    // 		if (newV) {
    // 			this.infoFormData = this.$copyDeep(newV)
    // 		}
    // 	}
    // }
  },
  data() {
    return {
      getSystemInfoOk: false, // 系统信息加载完毕(信息加载完毕后才能渲染el-casder,不然数据更新比lazyLoad后执行会导致数据无法回显)
      dialogImageUrl: '', // 预览url地址
      showViewer: false, // 预览图片弹窗显隐
      cascaderVal: '',
      treeOptions: [],
      fileList: [],
      headers: {
        'Tenant-Id': store.getters.tenantId,
        token: store.getters.token
      },
      infoFormTitle: editTitle, // 新增/编辑驱动表单，表单项配置
      // 新增/编辑表单，表单数据
      infoFormData: {
        name: '',
        creditCode: '',
        businessLicense: [],
        certificates: [
          {
            fileName: '',
            fileUrl: ''
          }
        ],
        industryTypeCode: '',
        contactPerson: '',
        contactTel: '',
        contactEmail: '',
        areaCodeList: [],
        address: '',
        memo: ''
      },
      // 新增/编辑表单，表单规则校验
      infoFormRules: editRules,
      foundation,
      orgId: this.$store.getters.orgNumId,
      ADD,
      EDIT,
      DETAIL
    }
  },

  created() {
    this.getFwsType()
    // this.getExternalServiceProvider()
    if (this.infoType == EDIT) {
      this.getDetailInfo()
    } else {
      this.getSystemInfoOk = true
    }
    // else {
    // 	this.infoFormData.isShowTitle = true // 表单title展示
    // }
  },

  components: {
    AreaSelection,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },

  computed: {},

  methods: {
    // 获取详情
    getDetailInfo() {
      ApiCustomerServiceProvider.customerServiceProviderDetail({ id: this.id }).then((res) => {
        let infoFormData = res
        // 处理详细地址信息
        if (infoFormData.address.includes('$')) {
          let address = res.address.split('$')
          infoFormData.address = address[address.length - 1]
        }
        //证件照
        if (infoFormData.businessLicense && infoFormData.businessLicense.length > 0) {
          infoFormData.businessLicense = [{ url: infoFormData.businessLicense }]
        }
        // 处理位置信息
        infoFormData.areaCodeList = [
          infoFormData.province.areaName + '/' + infoFormData.province.areaId,
          infoFormData.city.areaName + '/' + infoFormData.city.areaId,
          infoFormData.county.areaName + '/' + infoFormData.county.areaId
        ]

        // infoFormData.areaCodeList = ["6", "69", "610"]
        // 备注
        infoFormData.memo = infoFormData.remark
        this.infoFormData = infoFormData
        this.getSystemInfoOk = true

        console.log('this.infoFormData1111', this.infoFormData)
      })
    },
    // 新增/编辑-确认
    layerConfirm() {
      this.$refs.formInfo.formValidate().then(async (valid) => {
        if (valid) {
          let infoFormData = this.$copyDeep(this.infoFormData)
          let {
            areaCodeList,
            address,
            contactEmail,
            contactPerson,
            contactTel,
            creditCode,
            industryTypeCode,
            memo,
            name
          } = infoFormData
          let reqData = {
            name,
            address,
            contactEmail,
            contactPerson,
            contactTel,
            creditCode,
            industryTypeCode,
            areaCodeList,
            memo
          }
          // 营业执照
          reqData.businessLicense = infoFormData.businessLicense.map((e) => {
            return e.url
          })[0]
          // 位置信息
          function splitArea(cityType, nameType) {
            return infoFormData.areaCodeList[cityType].split('/')[nameType]
          }
          ; (reqData.province = { areaId: splitArea(0, 1), areaName: splitArea(0, 0) }),
            (reqData.city = { areaId: splitArea(1, 1), areaName: splitArea(1, 0) }),
            (reqData.county = { areaId: splitArea(2, 1), areaName: splitArea(2, 0) })
          // 新增
          if (this.infoType == ADD) {
            await ApiServiceProvider.externalServiceProviderCreate(reqData)
              .then((res) => {
                this.$emit('addSuccess')
                this.$message({
                  message: '新增成功！',
                  type: 'success'
                })
              })
              .catch((err) => {
                this.$message.error(err.errMsg || '新增失败！')
              })

            // 编辑
          } else {
            reqData.id = this.id
            await ApiCustomerServiceProvider.customerServiceProviderUpdate(reqData)
              .then((res) => {
                this.$emit('editSuccess')
                this.$message({
                  message: '修改成功！',
                  type: 'success'
                })
              })
              .catch((err) => {
                this.$message.error(err.errMsg || '修改失败！')
              })
          }
          // 校验失败
        } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
    // 预览
    handlePictureCardPreview(file) {
      this.showImgList = [file.fileUrl]
      this.showViewer = true
    },
    inputHandler(index) {
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/
      if (!regex.test(this.infoFormData.files[index].fileName)) {
        this.infoFormData.files[index].fileName = this.infoFormData.files[index].fileName.replace(
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ''
        )
      }
    },
    treeChange() { },
    initData() {
      this.$refs.formInfo.$children[0].clearValidate()
      this.infoFormData = {
        dishTypeName: '',
        sort: undefined,
        dishTypeId: ''
      }
    },
    fileExceed(files, fileList) {
      this.$message.error(`文件数量超出限制，最多上传1个文件！`)
    },
    fileBeforeUpload(file) {
      let fileMaxSize = 3
      let fileTypes = '.png,.jpg'
      if (!file) {
        return false
      }
      if (fileMaxSize) {
        const size = Math.floor((file.size / 1024 / 1024) * 100) / 100
        if (size > fileMaxSize) {
          this.$message.error(`文件大小不符，请上传${fileMaxSize}M大小内文件！`)
          return false
        }
      }
      if (fileTypes) {
        const fileTypesArr = fileTypes.split(',')
        const isTypeOk = this.fileTypeCheck(fileTypesArr, file.name)
        if (!isTypeOk) {
          this.$message.error(`文件格式不符，请上传${fileTypes}格式的文件！`)
          return false
        }
      }
      return true
    },
    fileTypeCheck(fileTypeList, filename) {
      return fileTypeList.indexOf(filename.substr(filename.lastIndexOf('.'))) != -1
    },
    // fileError(file) {},
    fileError(res) {
      console.log('上传失败', res);
      this.$message.error(res.msg || '上传失败');
      // this.infoFormData.pic.push({id: 2, name: '222', url: 'https://img0.baidu.com/it/u=161240736,2916109988&fm=253&fmt=auto&app=138&f=JPEG?w=472&h=472'})
    },
    fileRemove1(prop, file) {
      const index = this.infoFormData[prop].findIndex((e, i) => {
        return e.uid == file.uid
      })
      if (index != -1) {
        this.infoFormData[prop].splice(index, 1)
      }
    },
    fileSuccess(prop, res, file, fileList) {
      if (res && res.code == '0') {
        if (fileList.every((item) => item.status == 'success')) {
          fileList.forEach((e) => {
            if (e.response) {
              const newFile = { uid: e.uid, url: e.response.data.uri }
              if (!this.infoFormData[prop]) {
                this.infoFormData[prop] = []
              }
              this.infoFormData[prop].push(newFile)
            }
          })
        }
      } else {
        this.$message({
          message: `文件上传失败!`,
          type: 'error'
        })
      }
    },
    getFilenameWithoutExtension(filename) {
      const lastDotIndex = filename.lastIndexOf('.')
      if (lastDotIndex === -1) return filename.trim() // 没有找到点，可能没有扩展名
      return filename.substring(0, lastDotIndex).trim()
    },
    getFwsType() {
      ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'industry_type' }).then((res) => {
        let list = res.map((e) => {
          return {
            label: e.enumName,
            data: e.enumValue
          }
        })
        this.$formDesDyn(this.infoFormTitle, 'industryTypeCode', list)
      })
    }
  },
  beforeDestroy() {
    this.initData()
  }
}
</script>
<style lang='scss' scoped>
.dish-type-wrap {
  ::v-deep .el-input--suffix .el-input__inner {
    padding-right: 70px;
  }

  ::v-deep .material .el-button--text {
    color: #0366d6;
    font-family: PingFangSC-Medium;
    font-size: 14px;
  }

  ::v-deep .el-upload {
    text-align: left;
  }

  .file-wrap {
    position: relative;
    padding: 20px;
    display: flex;
    flex-direction: column;
    background-color: rgb(186, 216, 252);

    .delete-icon {
      font-size: 16px;
      position: absolute;
      right: 20px;
      top: 10px;

      &:hover {
        color: #0366d6;
      }
    }

    .info-module {
      display: flex;
      align-items: center;
      margin-bottom: 10px;

      .label {
        width: 70px;
        font-size: 14px;
      }

      .img-wrap {
        position: relative;
        width: 80px;
        height: 80px;

        &:hover {
          .hover-bg {
            display: flex;
          }
        }

        .upload-img {
          width: 100%;
          height: 100%;
        }

        .hover-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          display: none;
        }
      }
    }
  }
}
</style>