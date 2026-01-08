<template>
  <div class="dish-type-wrap">
    <form-content
      ref="formInfo"
      class="es-common-info-form-content"
      :formTitle="infoFormTitle"
      :formData="infoFormData"
      :fromRule="infoFormRules"
      formLabelWidth="100px"
    >
      <!-- <template slot="orgId">
        <el-cascader
          v-model="cascaderVal"
          ref="cascader"
          :options="treeOptions"
          :props="{ checkStrictly: true }"
          clearable
          :show-all-levels="false"
          @change="treeChange"
        ></el-cascader>
      </template> -->
      <!-- <template slot="orgId">
        <org-cascader
          :value="infoFormData.orgId"
          :width="400"
          class="cascader-box"
          :show-all-levels="false"
          collapse-tags
          clearable
          ref="orgCascader"
          placeholder="请选择审批机构"
          :orgId="orgId"
        />
      </template> -->
      <!-- 详情模式，人脸图片 -->
      <!-- <template slot="faceImageUrl">
        <template v-for="item in infoFormData.faceImageUrl">
          <el-image class="ev-img-preview show-img" :src="item.url" :preview-src-list="[item.url]"> </el-image>
        </template>
      </template> -->
      <!-- 详情模式，身份证正面图片 -->
      <!-- <template slot="idPositive">
        <template v-for="item in infoFormData.idPositive">
          <el-image class="ev-img-preview show-img" :src="item.url" :preview-src-list="[item.url]"> </el-image>
        </template>
      </template> -->
      <!-- 详情模式，身份证反面图片 -->
      <!-- <template slot="idReverse">
        <template v-for="item in infoFormData.idReverse">
          <el-image class="ev-img-preview show-img" :src="item.url" :preview-src-list="[item.url]"> </el-image>
        </template>
      </template> -->
      <!-- 附件列表 -->
      <!-- <template slot="files">
        <div class="file-wrap" v-if="infoFormData.files && infoFormData.files.length > 0">
          <div class="file-module" v-for="(item, index) in infoFormData.files" :key="index">
            <el-image class="ev-img-preview upload-img show-img" :src="item.fileUrl" :preview-src-list="[item.fileUrl]">
            </el-image>
            <div class="label">附件名称：{{ item.fileName || '--' }}</div>
          </div>
        </div>
        <div v-else>--</div>
      </template> -->
    </form-content>
  </div>
</template>

<script>
import { detailTitle, editRules } from './formdes.js'
// import { ADD, EDIT } from '@/utils/dataDict.js'
// import ApiFilingApply from '@/apis/filingApply'
import ApiMatter from '@/apis/matter'
// import { sex } from '@/utils/dataDict.js'
export default {
  props: {
    // id: {
    //   type: String,
    //   default: '',
    // },
    // info: [Object, String], // 编辑信息
    // infoType: Number, // 编辑类型
    currentApply: {
      type: Object,
      default: {},
    },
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
      cascaderVal: '',
      //   treeOptions: [],
      //   fileList: [],
      infoFormTitle: detailTitle, // 新增/编辑驱动表单，表单项配置
      // 新增/编辑表单，表单数据
      infoFormData: {
        // step: 2,
        // sex: 1,
        // faceImageUrl: [],
        // idPositive: [],
        // idReverse: [],
        // files: [
        //   {
        //     fileName: '',
        //     fileUrl: '',
        //   },
        // ],
        // dishTypeName: '', // 菜品名称
        // sort: undefined, // 菜品排序
      },
      // 新增/编辑表单，表单规则校验
      infoFormRules: editRules,
      //   orgId: this.$store.getters.orgNumId,
    }
  },

  created() {
    this.infoFormData = JSON.parse(JSON.stringify(this.currentApply))
    // console.log(this.infoFormData)
    // if (this.infoType == EDIT) {
    // this.getDetailInfo()
    // this.getExternalServiceProvider()
    // this.fomrFormat()
    // } else {
    // 	this.infoFormData.isShowTitle = true // 表单title展示
    // }
  },

  components: {},

  computed: {},

  methods: {
    // treeChange() {},
    initData() {
      // this.$refs.formInfo.$children[0].clearValidate() // 清空校验
      // 清空数据
      this.infoFormData = {
        // orgId: '',
        // externalProviderId: '',
        // idNo: '',
        // externalUserName: '',
        // post: '',
        // sex: 1,
        // phone: '',
        // faceImageUrl: [],
        // idPositive: [],
        // idReverse: [],
        // files: [
        //   {
        //     fileName: '',
        //     fileUrl: '',
        //   },
        // ],
      }
    },
    // 服务商列表
    // async getExternalServiceProvider() {
    //   // this.tableLoading = true
    //   // this.btnLoading = true
    //   // let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
    //   // console.log('reqData', reqData, this.searchInfo)
    //   //
    //   await ApiFilingApply.externalServiceProvider({ pageNo: 1, pageSize: 100 })
    //     .then((res) => {
    //       // this.tableLoading = false
    //       // res.result.forEach(item => {
    //       //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
    //       // })
    //       let list = res || []
    //       list = list.map((e) => {
    //         return {
    //           data: e.id,
    //           label: e.name,
    //         }
    //       })
    //       console.log('getExternalServiceProvider', list)
    //       this.$formDesDyn(this.infoFormTitle, 'externalProviderId', list)
    //       // this.total = res.total || 0
    //     })
    //     .catch((err) => {
    //       // this.tableLoading = false
    //       err.errMsg && this.$message.error(err.errMsg)
    //     })
    // },
    // 获取详情
    // async getDetailInfo() {
    //   ApiFilingApply.externalUserDetail({ id: this.id }).then((res) => {
    //     console.log('res', res)
    //     // let infoFormData = {
    //     // 	orgId: '1111',
    //     // 	externalProviderId: '2222',
    //     // 	idNo: '3333',
    //     // 	externalUserName: '44444',
    //     // 	post: '55555',
    //     // 	sex: 1,
    //     // 	phone: '66666',
    //     // 	faceImageUrl: 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/file/8471066771569766400.jpg',
    //     // 	idPositive: 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/file/8471066771569766400.jpg',
    //     // 	idReverse: 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/file/8471066771569766400.jpg',
    //     // 	files: [{
    //     // 		fileName: '',
    //     // 		fileUrl: 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/file/8471066771569766400.jpg'
    //     // 	}],
    //     // }

    //     let infoFormData = res
    //     if (infoFormData.faceImageUrl) {
    //       infoFormData.faceImageUrl = [{ url: infoFormData.faceImageUrl }]
    //     }
    //     if (infoFormData.idPositive) {
    //       infoFormData.idPositive = [{ url: infoFormData.idPositive }]
    //     }
    //     if (infoFormData.idReverse) {
    //       infoFormData.idReverse = [{ url: infoFormData.idReverse }]
    //     }
    //     this.infoFormData = infoFormData
    //   })
    //   //   this.$httpServer.getDriveInfo({driverId: this.id}).then((res) => {
    //   // 		if (res.code == '200') {
    //   // 			console.log('getDriveInfo-res', res.data)
    //   // 			let infoFormData = res.data
    //   // 			// infoFormData.isParam = true
    //   // 			// 驱动信息
    //   // 			// infoFormData.file = res.driverPath
    //   // 			this.infoFormData = infoFormData
    //   // 			this.$set(this.infoFormData, 'isShowDriveInfo', true) // 控制只读框(驱动名/协议/版本)的展示
    //   // 			// 文件上传相关展示
    //   // 			this.infoFormTitle.forEach(e => {
    //   // 				if (e.prop == 'driverOriginName' && infoFormData.driverOriginName) {
    //   // 					e.fileList = [{name: infoFormData.driverOriginName}] // 驱动文件名展示
    //   // 					e.btnShow = false //上传按钮隐藏
    //   // 				}
    //   // 				if (e.prop == 'parameterName' && infoFormData.parameterName) {
    //   // 					e.fileList = [{name: infoFormData.parameterName}] // 驱动参数文件名展示
    //   // 					e.btnShow = false //上传按钮隐藏
    //   // 					this.$set(this.infoFormData, 'isParamterShow', true) // 文件详情展示
    //   // 				}
    //   // 			})
    //   // 			// this.$refs.refresh()
    //   // 			// this.infoFormData.isParam = parameter ? true : false // parameter的开关
    //   // 			console.log('this.infoFormData', this.infoFormData)
    //   // 			console.log('this.infoFormTitle', this.infoFormTitle)
    //   // 		}
    //   // 	})
    // },
    // 新增/编辑-确认
    layerConfirm() {
      // 表单内容校验
      this.$refs.formInfo.formValidate().then(async (valid) => {
        // 校验成功
        if (valid) {
          console.log('this.infoFormData', this.infoFormData)
          try {
            await ApiMatter.matterTypeModify({ ...this.infoFormData })
            this.$emit('success', 'checkLayer')
            this.$message({
              message: '提交成功！',
              type: 'success',
            })
          } catch (err) {
            this.$message.error(err.errMsg || '提交失败！')
          }

          // 新增
          // 	let { dishTypeName, sort } = this.infoFormData
          // 	let reqData = { dishTypeName, sort }
          // 	console.log('layerConfirm-add', reqData)
          // 	this.$httpServer.webDishTypeCreate(reqData).then(res => {
          //     console.log('res', res)
          // 		if (res && res.code == 0) {
          // 			// this.getTableList() // 刷新列表
          // 			// 隐藏弹框
          // 			// this.$refs.formEdit.layerToggle()
          // 			this.$emit('editSuccess')
          // 			// 提示信息
          // 			this.$message({
          // 				message: '提交成功！',
          // 				type: 'success',
          // 				// offset: '500'
          // 			})
          // 		}
          // 	})
          // 校验失败
        } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
    // 表格项format函数定义，用于转化列表接口返回值—>中文
    // fomrFormat() {
    //   this.$formDesDyn(this.infoFormTitle, 'sex', sex) // 性别
    //   // this.$formDesDyn(this.infoFormTitle, 'time', timeScale); // 房间设施类型
    // },
  },
  beforeDestroy() {
    console.log('beforeDestroy')
    this.infoFormTitle.forEach((element) => {
      element.disabled = true
    })
    this.$emit('initFormText')

    this.initData()
  },
}
</script>
<style lang="scss" scoped>
.dish-type-wrap {
  ::v-deep .el-input--suffix .el-input__inner {
    padding-right: 70px;
  }
  ::v-deep .material .el-button--text {
    color: #0366d6;
    font-family: PingFangSC-Medium;
    font-size: 14px;
  }
  .show-img {
    width: 80px;
    height: 80px;
  }
  .file-wrap {
    width: 100%;
    padding: 16px;
    background-color: rgb(186, 216, 252);
    border-radius: 4px;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .file-module {
      display: flex;
      flex-direction: column;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      margin-right: 10px;
      margin-bottom: 10px;
    }
    .label {
      color: #666;
      font-size: 14px;
      margin-top: 10px;
      font-family: PingFangSC-Medium;
    }
  }
}
</style>
