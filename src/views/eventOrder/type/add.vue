<template>
  <div class="filing-info-edit-wrap">
    <form-content
      class="es-common-info-form-content"
      ref="formInfo"
      :formTitle="infoFormTitle"
      :formData="infoFormData"
      :fromRule="infoFormRules"
      formLabelWidth="110px"
    >
      <!-- <template slot="orgId">
        <org-cascader
          style="width: 90%"
          :value="infoFormData.orgId"
          @input="changeOrg"
          class="cascader-box"
          :show-all-levels="false"
          collapse-tags
          clearable
          ref="orgCascader"
          placeholder="请选择机构"
          :orgId="orgId"
          :filterId="filterId"
        />
        <el-cascader v-model="cascaderVal" ref="cascader" :options="treeOptions" :props="{ checkStrictly: true }"
          clearable :show-all-levels="false" @change="treeChange"></el-cascader>
      </template> -->

      <!-- <template slot="files">
        <el-button size="small" type="primary" @click="addCertificates">添加附件</el-button>
        <div class="certificates-wrap" v-if="infoFormData.files && infoFormData.files.length > 0">
          <div class="certificate-module" v-for="(item, index) in infoFormData.files" :key="item.key">
            <div class="info-module">
              <div class="label">附件图片：</div>
              <el-form-item class="value" :prop="`files[${index}].fileUrl`" :label="''">
                <UploadImg
                  class="certificate-img"
                  :ref="`upload${index}`"
                  :eventName="`upload${index}`"
                  :action="`/api/${foundation.uploadFile.url}`"
                  :autoUpload="true"
                  :showFileList="true"
                  name="file"
                  :limit="1"
                  accept=".png,.jpg"
                  :fileMaxSize="3"
                  tipsText="图片格式支持jpg/png，文件小于3M"
                  :fileList="item.fileUrl"
                  :headers="headers"
                  @fileSuccess="
                    (res, file, fileList) => {
                      fileSuccess1(res, file, fileList, index)
                    }
                  "
                  @fileError="
                    (res, file, fileList) => {
                      fileError(res, file, fileList, index)
                    }
                  "
                  @fileRemove="
                    (file, fileList) => {
                      fileRemove1(file, fileList, index)
                    }
                  "
                >
                  @fileChange=" (file, fileList) => { fileChange(file, fileList, index) } "
                </UploadImg>
              </el-form-item>
            </div>
            <div class="info-module">
              <div class="label">附件名称：</div>
              <el-form-item class="value" :prop="`files[${index}].fileName`" :label="''" :rules="showNameRules">
                <el-input
                  size="small"
                  v-model="item.fileName"
                  placeholder="请输入附件名称"
                  :maxlength="30"
                  :minlength="2"
                  :show-word-limit="true"
                  @input="inputHandler(index)"
                ></el-input>
              </el-form-item>
            </div>
            <i class="delete-icon el-icon-delete" @click="certificatesRemove(index)"></i>
          </div>
        </div>
        <el-upload
          ref="fjUpload"
          class="upload-fj"
          :action="`/api/${foundation.uploadFile.url}`"
          :limit="1"
          :file-list="fileList"
          :before-upload="fileBeforeUpload"
          :show-file-list="false"
          :on-remove="fileRemove2"
          :on-success="
            (res, file, fileList) => {
              return fileSuccess1(res, file, fileList)
            }
          "
          :on-exceed="fileExceed"
          :headers="headers"
        >
          <el-button size="small" type="primary">点击上传</el-button>
          <div slot="tip" class="el-upload__tip">只能上传jpg/png文件，且不超过500kb</div>
        </el-upload>
        <div class="file-wrap" v-show="infoFormData.files[0].fileUrl">
          <div class="info-module">
            <div class="label">附件图片：</div>
            <div class="img-wrap">
              <img class="upload-img el-upload-list__item-thumbnail" :src="infoFormData.files[0].fileUrl" />
              <span class="hover-bg">
                <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(infoFormData.files[0])">
                  <i style="font-size: 24px" class="el-icon-zoom-in"></i>
                </span>
              </span>
            </div>
          </div>
          <div class="info-module">
            <div class="label">附件名称：</div>
            <el-form-item :prop="'files[0].fileName'" :label="''">
              <el-input
                size="small"
                v-model="infoFormData.files[0].fileName"
                :maxlength="30"
                :minlength="2"
                :show-word-limit="true"
                @input="inputHandler(0)"
              ></el-input>
            </el-form-item>
          </div>
          <i class="delete-icon el-icon-delete" @click="fileRemove2"></i>
        </div>
      </template> -->
    </form-content>
    <!-- <div v-show="step == 2" class="successed">
      <i class="el-icon-success icon"></i>
      <div class="text">添加备案人员成功</div>
      <el-button size="small" @click="back">返回</el-button>
    </div> -->
    <!-- 图片预览 -->
    <!-- <el-dialog :visible.sync="dialogVisible" :append-to-body="true" style="z-index: 2010">
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog> -->
  </div>
</template>

<script>
import { editTitle, editRules, showNameRules } from './formdes.js'
// import { ADD, EDIT } from '@/utils/dataDict.js'
import { foundation } from '@/config/apis'
import { findRef } from '@/utils/util'
//import ApiFilingApply from '@/apis/filingApply'
import ApiMatter from '@/apis/matter'
import orgCascader from '@/components/orgCascader'
import UploadImg from '@/components/uploadImg'
import store from '@/store'
import template from './../template/index.vue'
export default {
  props: {
    info: [Object, String], // 编辑信息
    infoType: Number, // 编辑类型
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
    // step(newV) {
    //   console.log('newV', newV)
    //   this.infoFormData.step = newV
    // },
  },
  data() {
    return {
      dialogImageUrl: '', // 预览url地址
      dialogVisible: false, // 预览图片弹窗显隐
      cascaderVal: '',
      treeOptions: [],
      // fileList: [],
      headers: {
        'Tenant-Id': store.getters.tenantId,
        token: store.getters.token,
      },
      infoFormTitle: editTitle, // 新增/编辑驱动表单，表单项配置
      // 新增/编辑表单，表单数据
      infoFormData: {
        step: 0,

        name: '',
        memo: '',
        // dishTypeName: '', // 菜品名称
        // sort: undefined, // 菜品排序
      },
      // 新增/编辑表单，表单规则校验
      infoFormRules: editRules,
      foundation,
      orgId: this.$store.getters.orgNumId,
      filterId: '',
      showNameRules,
    }
  },

  created() {
    // this.getExternalServiceProvider()
    // if (this.infoType == EDIT) {
    // 	this.getDetailInfo()
    // } else {
    // 	this.infoFormData.isShowTitle = true // 表单title展示
    // }
  },

  components: { orgCascader, UploadImg, template },

  computed: {},

  methods: {
    // haha() {
    //   console.log('111haha')
    // },
    // back() {
    //   this.$emit('over')
    // },
    // 删除证书
    // certificatesRemove(index) {
    //   this.infoFormData.files.splice(index, 1)
    // },
    // addCertificates() {
    //   console.log('addCertificates')
    //   this.infoFormData.files.push({
    //     key: this.$uuid(),
    //     fileName: '',
    //     fileUrl: [],
    //   })
    // },
    // changeOrg(data) {
    //   console.log('changeOrg', data)
    //   this.infoFormData.orgId = data
    // },
    // deleteFile() {
    //   this.infoFormData.files[0].fileName = ''
    //   this.infoFormData.files[0].fileUrl = ''
    // },
    // 预览
    // handlePictureCardPreview(file) {
    //   this.dialogImageUrl = file.fileUrl
    //   this.dialogVisible = true
    // },
    // inputHandler(index) {
    //   console.log('index', index)
    //   // const regex = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/; // 仅限制输入中文、英文、数字
    //   const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/ // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
    //   if (!regex.test(this.infoFormData.files[index].fileName)) {
    //     // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
    //     this.infoFormData.files[index].fileName = this.infoFormData.files[index].fileName.replace(
    //       // /[^\u4e00-\u9fa5a-zA-Z0-9]/g, // 仅限制输入中文、英文、数字
    //       /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
    //       ''
    //     )
    //   }
    // },
    // treeChange() {},
    initData() {
      this.$refs.formInfo.$children[0].clearValidate() // 清空校验
      // 清空数据
      this.infoFormData = {
        //  step: 0,
        orgId: '',
        externalProviderId: '',
        idNo: '',
        externalUserName: '',
        post: '',
        sex: 0,
        phone: '',
        faceImageUrl: [],
        idPositive: [],
        idReverse: [],
        files: [],
      }
    },
    // 文件超出限制
    // fileExceed(files, fileList) {
    //   this.$message.error(`文件数量超出限制，最多上传1个文件！`)
    //   console.log('fileExceed-files', files, fileList)
    // },
    // 文件上传前执行, 文件大小(12)单位M, 文件类型('.json,.word')
    // fileBeforeUpload(file) {
    //   let fileMaxSize = 3
    //   let fileTypes = ".png,.jpg"
    //   console.log('fileBeforeUpload-????', file, fileMaxSize, fileTypes)
    //   // this.$emit(`fileBeforeUpload`, file, fileMaxSize, fileTypes)
    //   if (!file) {
    //     return false
    //   }
    //   console.log('fileBeforeUpload')
    //   // 如果需要文件大小校验
    //   if (fileMaxSize) {
    //     const size = Math.floor((file.size / 1024 / 1024) * 100) / 100 // 文件大小校验
    //     if (size > fileMaxSize) {
    //       console.log('文件大小不符合')
    //       this.$message.error(`文件大小不符，请上传${fileMaxSize}M大小内文件！`)

    //       return false
    //     }
    //   }
    //   if (fileTypes) {
    //     const fileTypesArr = fileTypes.split(',')
    //     const isTypeOk = this.fileTypeCheck(fileTypesArr, file.name) // 文件格式校验
    //     console.log('fileTypesArr', fileTypesArr, isTypeOk, file.name)
    //     if (!isTypeOk) {
    //       this.$message.error(`文件格式不符，请上传${fileTypes}格式的文件！`)

    //       return false
    //     }
    //   }

    //   return true
    // },
    // fileTypeCheck(fileTypeList, filename) {
    //   // console.log("filename", filename);
    //   return (
    //     fileTypeList.indexOf(filename.substr(filename.lastIndexOf("."))) != -1
    //   );
    // },
    // 上传失败
    fileError(res) {
      console.log('上传失败', res)
      this.$message.error(res.msg || '上传失败')
      // this.infoFormData.pic.push({id: 2, name: '222', url: 'https://img0.baidu.com/it/u=161240736,2916109988&fm=253&fmt=auto&app=138&f=JPEG?w=472&h=472'})
    },
    // 文件删除
    fileRemove(prop, file) {
      console.log('文件删除', file, prop, this.infoFormData[prop])
      const index = this.infoFormData[prop].findIndex((e, i) => {
        return e.uid == file.uid
      })
      console.log('文件删除-index', index)
      if (index != -1) {
        this.infoFormData[prop].splice(index, 1)
      }
      console.log('this.infoFormData', this.infoFormData)
    },
    // 文件移除
    // fileRemove2(file, fileList) {
    //   // this.$emit(`fileRemove`, file, fileList)
    //   // 删除展示的文件
    //   // const eventName = this.eventName || 'upload'
    //   const idx = this.$refs.fjUpload.uploadFiles.findIndex(item => item.uid == this.infoFormData.files[0].uid)
    //   this.$refs.fjUpload.uploadFiles.splice(idx, 1)

    //   // const index = this.infoFormData.files.findIndex((e, i) => {
    //   //   return e.uid == file.uid;
    //   // });
    //   // console.log('文件删除-index', index);
    //   // if (index != -1) {
    //     this.infoFormData.files[0].fileName = '';
    //     this.infoFormData.files[0].fileUrl = '';
    //     this.infoFormData.files[0].uid = '';
    //   // }
    // },
    // 上传成功
    fileSuccess(prop, res, file, fileList) {
      console.log('fileSuccessDrive', res, file, fileList)
      // this.$refs.driveInfo.$refs.drive[0].clearFiles() // 清空上传列表,用于直接再次上传
      if (res && res.code == '0') {
        if (fileList.every((item) => item.status == 'success')) {
          fileList.forEach((e) => {
            // 新提交的文件
            if (e.response) {
              const newFile = { uid: e.uid, url: e.response.data.uri }
              if (!this.infoFormData[prop]) {
                this.infoFormData[prop] = []
              }
              this.infoFormData[prop].push(newFile)
            }
          })

          console.log('this.infoFormData', this.infoFormData)
        }
      } else {
        // const uploadCom = findRef(`${prop}Wrap`, this.$refs.formInfo.$refs);

        console.log('uploadCom', uploadCom)
        this.$message({
          message: res.msg || '文件上传失败!',
          type: 'error',
        })
      }
    },
    // 上传成功
    fileSuccess1(res, file, fileList, index) {
      console.log('fileSuccessDrive', res, file, fileList)
      // this.$refs.driveInfo.$refs.drive[0].clearFiles() // 清空上传列表,用于直接再次上传
      if (res && res.code == '0') {
        if (fileList.every((item) => item.status == 'success')) {
          fileList.forEach((e) => {
            // 新提交的文件
            if (e.response) {
              const newFile = { uid: e.uid, url: e.response.data.uri }
              // if (!this.infoFormData.files[index]) {
              //   console.log('!!@#@!#@!#@!#!!@#!@#!@#')
              //   // this.infoFormData.files[index] = [];
              //   this.$set(this.infoFormData.files, index, [])
              // }
              // this.$set(this.infoFormData.files, index, newFile)
              // this.infoFormData.files[index].push(newFile)
              // this.$set(this.infoFormData.files[index], 'uid', e.uid)
              this.infoFormData.files[index].fileUrl.push(newFile)
              // this.$set(this.infoFormData.files[index], 'url', e.response.data.uri)
              let name = this.getFilenameWithoutExtension(e.response.data.fileName)
              console.log('name', name)
              this.$set(this.infoFormData.files[index], 'fileName', decodeURIComponent(name))
              // this.infoFormData.files[index].uid = e.uid
              // this.infoFormData.files[index].fileUrl = e.response.data.uri
              // this.infoFormData.files[index].fileName = this.getFilenameWithoutExtension(e.response.data.fileName)
              console.log('fileSuccess1', e, this.infoFormData.files)
              // this.infoFormData.files.push(newFile);
            }
          })
          console.log('this.infoFormData', this.infoFormData)
        }
      } else {
        this.$message({
          message: `文件上传失败!`,
          type: 'error',
        })
      }
    },
    // fileError1(res, file, fileList, index) {
    //   console.log('fileError1')
    // },
    // 文件删除
    fileRemove1(file, fileList, index) {
      console.log('fileRemove1', file, fileList, index)
      // this.$emit(`fileRemove`, file, fileList)
      // 删除展示的文件
      // const eventName = this.eventName || 'upload'
      // const idx = this.$refs.fjUpload.uploadFiles.findIndex(item => item.uid == this.infoFormData.certificates[0].uid)
      // this.$refs.fjUpload.uploadFiles.splice(idx, 1)

      // const index = this.infoFormData.files.findIndex((e, i) => {
      //   return e.uid == file.uid;
      // });
      // console.log('文件删除-index', index);
      // if (index != -1) {
      // this.infoFormData.certificates[index].certificateName = '';
      this.infoFormData.files[index].fileUrl = []
      // this.infoFormData.certificates[index].uid = '';
      // }
    },
    getFilenameWithoutExtension(filename) {
      const lastDotIndex = filename.lastIndexOf('.')
      if (lastDotIndex === -1) return filename.trim() // 没有找到点，可能没有扩展名
      return filename.substring(0, lastDotIndex).trim()
    },
    // 获取详情
    // getDetailInfo() {
    //   this.$httpServer.getDriveInfo({driverId: this.id}).then((res) => {
    // 		if (res.code == '200') {
    // 			console.log('getDriveInfo-res', res.data)
    // 			let infoFormData = res.data
    // 			// infoFormData.isParam = true
    // 			// 驱动信息
    // 			// infoFormData.file = res.driverPath
    // 			this.infoFormData = infoFormData
    // 			this.$set(this.infoFormData, 'isShowDriveInfo', true) // 控制只读框(驱动名/协议/版本)的展示
    // 			// 文件上传相关展示
    // 			this.infoFormTitle.forEach(e => {
    // 				if (e.prop == 'driverOriginName' && infoFormData.driverOriginName) {
    // 					e.fileList = [{name: infoFormData.driverOriginName}] // 驱动文件名展示
    // 					e.btnShow = false //上传按钮隐藏
    // 				}
    // 				if (e.prop == 'parameterName' && infoFormData.parameterName) {
    // 					e.fileList = [{name: infoFormData.parameterName}] // 驱动参数文件名展示
    // 					e.btnShow = false //上传按钮隐藏
    // 					this.$set(this.infoFormData, 'isParamterShow', true) // 文件详情展示
    // 				}
    // 			})
    // 			// this.$refs.refresh()
    // 			// this.infoFormData.isParam = parameter ? true : false // parameter的开关
    // 			console.log('this.infoFormData', this.infoFormData)
    // 			console.log('this.infoFormTitle', this.infoFormTitle)
    // 		}
    // 	})
    // },
    // 服务商列表
    async getExternalServiceProvider() {
      // this.tableLoading = true
      // this.btnLoading = true
      // let reqData = Object.assign({}, this.pageInfo, this.searchInfo)
      // console.log('reqData', reqData, this.searchInfo)
      //
      await ApiFilingApply.externalServiceProvider({ pageNo: 1, pageSize: 100 })
        .then((res) => {
          // this.tableLoading = false
          // res.result.forEach(item => {
          //   item.orderDesc = item.orderDesc.replace(/\n/g, "<br>");
          // })
          let list = res || []
          list = list.map((e) => {
            return {
              data: e.id,
              label: e.name,
            }
          })
          console.log('getExternalServiceProvider', list)
          this.$formDesDyn(this.infoFormTitle, 'externalProviderId', list)
          // this.total = res.total || 0
        })
        .catch((err) => {
          // this.tableLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    layerConfirm1() {
      console.log('layerConfirm1')
      this.$refs.formInfo.formValidate().then(async (valid) => {
        console.log('layerConfirm1-valid', valid)
        // 校验成功
        if (valid) {
          this.$emit('update:step', 1)
        } else {
          // console.log('errors', errors)
          // errorsStrs = errors.map(e => {
          //   let target = this.infoFormTitle.find(item => e.field == item.prop)
          //   return (target && target.label) || ''
          // })
          // if (errorsStrs.length > 0) {
          //   this.$message.error(`填写不符合规范，请检查${errorsStrs.join(',')}后重试！`)
          // } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
    // 新增/编辑-确认
    layerConfirm2() {
      console.log('layerConfirm2')
      // 表单内容校验
      this.$refs.formInfo.formValidate().then(async (valid) => {
        // 校验成功
        if (valid) {
          const from = { name: this.infoFormData.name, memo: this.infoFormData.memo }
          try {
            await ApiMatter.matterTypeCreate(from)

            this.$emit('success', 'addLayer')
            this.$message({
              message: '提交成功！',
              type: 'success',
            })
          } catch (err) {
            this.$message.error(err.errMsg || '提交失败1！')
          }
          // 刷新列

          // let reqData = this.$copyDeep(this.infoFormData)
          // reqData.faceImageUrl = reqData.faceImageUrl.map((e) => e.url)[0]
          // reqData.idPositive = reqData.idPositive.map((e) => e.url)[0]
          // reqData.idReverse = reqData.idReverse.map((e) => e.url)[0]
          // // 证书
          // if (this.infoFormData.files && this.infoFormData.files.length > 0) {
          //   reqData.files = this.infoFormData.files.map((e) => {
          //     return {
          //       fileName: e.fileName,
          //       fileUrl: (e.fileUrl && e.fileUrl.length > 0 && e.fileUrl[0].url) || '',
          //     }
          //   })
          // }
          // // reqData.files = reqData.files.map(e => {
          // //   return {
          // //     fileName: e.fileName,
          // //     fileUrl: e.fileUrl
          // //   }
          // // });
          // console.log('reqData', reqData)
          // // 新增
          // // if (this.infoType == ADD) {
          // // 	let { dishTypeName, sort } = this.infoFormData
          // // 	let reqData = { dishTypeName, sort }
          // // 	console.log('layerConfirm-add', reqData)
          // await ApiFilingApply.externalUserCreate(reqData)
          //   .then((res) => {
          //     this.$emit('success')
          //     this.$message({
          //       message: '提交成功！',
          //       type: 'success',
          //     })
          //   })
          //   .catch((err) => {
          //     console.log('err', err)
          //     this.$message.error(err.errMsg || '提交失败1！')
          //   })
          // 校验失败
        } else {
          // console.log('errors', errors)
          // errorsStrs = errors.map(e => {
          //   let target = this.infoFormTitle.find(item => e.field == item.prop)
          //   return (target && target.label) || ''
          // })
          // if (errorsStrs.length > 0) {
          //   this.$message.error(`填写不符合规范，请检查${errorsStrs.join(',')}后重试！`)
          // } else {
          //   this.$message.error('填写不符合规范，请检查后重试！')
          // }
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
  },
  beforeDestroy() {
    console.log('beforeDestroy')
    this.initData()
  },
}
</script>
<style lang="scss" scoped>
.filing-info-edit-wrap {
  padding: 20px 0;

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

  .successed {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    .icon {
      font-size: 60px;
      color: #67c23a;
      margin-bottom: 16px;
    }

    .text {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 16px;
    }
  }

  .certificate-module {
    position: relative;
    padding: 20px;
    padding-bottom: 10px;
    margin-top: 10px;
    display: flex;
    flex-direction: column;
    // background-color: rgb(186,216,252);
    background-color: #f5f7fa;
    border-radius: 4px;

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
        min-width: 70px;
        font-size: 14px;
      }

      .value {
        flex: 1;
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

  // .file-wrap {
  //   position: relative;
  //   padding: 20px;
  //   display: flex;
  //   flex-direction: column;
  //   background-color: rgb(186,216,252);
  //   .delete-icon {
  //     font-size: 16px;
  //     position: absolute;
  //     right: 20px;
  //     top: 10px;
  //     &:hover {
  //       color: #0366D6;
  //     }
  //   }
  //   .info-module {
  //     display: flex;
  //     align-items: center;
  //     margin-bottom: 10px;
  //     .label {
  //       width: 70px;
  //       font-size: 14px;
  //     }
  //     .img-wrap {
  //       position: relative;
  //       width: 80px;
  //       height: 80px;
  //       &:hover {
  //         .hover-bg {
  //           display: flex;
  //         }
  //       }
  //       .upload-img {
  //         width: 100%;
  //         height: 100%;
  //       }
  //       .hover-bg {
  //         position: absolute;
  //         top: 0;
  //         left: 0;
  //         width: 100%;
  //         height: 100%;
  //         background: rgba(0, 0, 0, 0.5);
  //         color: #fff;
  //         display: flex;
  //         align-items: center;
  //         justify-content: center;
  //         display: none;
  //       }
  //     }

  //   }
  // }
}
</style>
<style lang="scss">
.filing-info-edit-wrap {
  .avatar-uploader .el-upload--picture-card,
  .avatar-uploader .avatar-uploader-icon,
  .el-upload-list--picture-card .el-upload-list__item {
    width: 80px;
    height: 80px;
  }

  .el-upload--picture-card,
  .common-form-wrap .avatar-uploader-icon {
    line-height: 80px;
  }

  .el-date-editor--daterange.el-input__inner {
    width: 100%;
  }

  .cascader-box .el-cascader {
    width: 100%;
    margin-top: 0px;
  }
}
</style>
