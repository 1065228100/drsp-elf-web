<template>
  <div class="service-provider-edit-wrap">
    <form-content class="es-common-info-form-content" ref="formInfo" :formTitle="infoFormTitle" :formData="infoFormData"
      :fromRule="infoFormRules" formLabelWidth="100px"
      @fileSuccess_business="(res, file, fileList) => { return fileSuccess('businessLicense', res, file, fileList) }"
      @fileError_business="fileError"
      @fileRemove_business="(file, fileList) => { return fileRemove('businessLicense', file, fileList) }"
      @fileChange_business="fileChange">
      <!-- 位置 -->
      <template slot="areaCodeList">
        <AreaSelection v-if="getSystemInfoOk" :data.sync="infoFormData.areaCodeList"></AreaSelection>
      </template>
      <!-- 证件 -->
      <template slot="certificates">
        <el-button size="small" type="primary" @click="addCertificates">添加证件</el-button>
        <div class="certificates-wrap" v-if="infoFormData.certificates && infoFormData.certificates.length > 0">
          <!-- <div class="certificate-module" :key="item.key"> -->
          <div class="certificate-module" v-for="(item, index) in infoFormData.certificates" :key="item.key">
            <div class="info-module">
              <!-- <div class="label"></div> -->
              <el-form-item class="value" label="上传证件：" label-width="100px"
                :prop="`certificates[${index}].certificateUrl`" :rules="[
                  {
                    required: true,
                    message: '请上传证件',
                    trigger: 'blur'
                  }
                ]">
                <UploadImg class="certificate-img" :ref="`upload${index}`" :eventName="`upload${index}`"
                  :action="`/api/${foundation.uploadFile.url}`" :autoUpload="true" :showFileList="true" name="file"
                  :limit="1" accept=".png,.jpg" :fileMaxSize="3" tipsText='图片格式支持jpg/png，文件小于3M'
                  :fileList="item.certificateUrl" :headers="headers" @fileSuccess="(res, file, fileList) => {
                    fileSuccess1(res, file, fileList, index)
                  }
                    " @fileError="(res, file, fileList) => {
    fileError(res, file, fileList, index)
  }
    " @fileRemove="(file, fileList) => {
    fileRemove1(file, fileList, index)
  }
    " @fileChange="(file, fileList) => {
    fileChange1(file, fileList, item.eventName)
  }
    ">
                </UploadImg>
              </el-form-item>
            </div>
            <div class="info-module">
              <!-- <div class="label">证件编号：</div> -->
              <el-form-item label="证件编号：" class="value" label-width="100px"
                :prop="`certificates[${index}].certificateCode`" :rules="showNoRules">
                <el-input size="small" v-model="item.certificateCode" placeholder="请输入证件编号" :maxlength="30" :minlength="2"
                  :show-word-limit="true" @input="certificateNoInputHandler(index)"></el-input>
              </el-form-item>
            </div>
            <div class="info-module">
              <!-- <div class="label"></div> -->
              <el-form-item label="证件名称：" class="value" label-width="100px"
                :prop="`certificates[${index}].certificateName`" :rules="showNameRules">
                <el-input size="small" v-model="item.certificateName" placeholder="请输入证件名称" :maxlength="30" :minlength="2"
                  :show-word-limit="true" @input="certificateNameInputHandler(index)"></el-input>
              </el-form-item>
            </div>
            <div class="info-module">
              <!-- <div class="label">有效期：</div> -->
              <el-form-item label="有效期：" class="value" label-width="100px" :prop="`certificates[${index}].times`">
                <el-date-picker size="small" v-model="item.times" type="daterange" value-format="timestamp"
                  range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期">
                </el-date-picker>
              </el-form-item>
            </div>
            <i class="delete-icon el-icon-delete" @click="certificatesRemove(index)"></i>
          </div>
        </div>
      </template>
    </form-content>
    <!-- 图片预览 -->
    <!-- <el-dialog :visible.sync="dialogVisible" :append-to-body="true" style="z-index: 2010">
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog> -->
    <!-- 图片预览 -->
    <el-image-viewer v-if="showViewer" :on-close="() => { showViewer = false }" :url-list="showImgList" />
  </div>
</template>

<script>
import { editTitle, editRules, showNameRules, showNoRules } from './formdes.js'
// import { ADD, EDIT } from '@/utils/dataDict.js'
import { foundation } from '@/config/apis'
import ApiFilingApply from "@/apis/filingApply"
import { isThisSysAirport, ADD, EDIT, DETAIL } from "@/utils/dataDict.js";
import ApiServiceProvider from "@/apis/serviceProvider"
import AreaSelection from "@/components/areaSelection/newIndex"
import UploadImg from '@/components/uploadImg'
export default {
  props: {
    id: [Number, String], // 编辑信息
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
  },
  data() {
    return {
      getSystemInfoOk: false, // 系统信息加载完毕(信息加载完毕后才能渲染el-casder,不然数据更新比lazyLoad后执行会导致数据无法回显)
      dialogImageUrl: '', // 预览url地址
      showViewer: false, // 预览图片弹窗显隐
      cascaderVal: '',
      treeOptions: [],
      headers: {
        'Tenant-Id': this.$store.getters.tenantId,
        'token': store.getters.token,
      },
      infoFormTitle: [], // 新增/编辑驱动表单，表单项配置
      // 新增/编辑表单，表单数据
      infoFormData: {
        name: '',
        creditCode: '',
        businessLicense: [],
        test: [],
        certificates: [],
        // {
        //   certificateName: '',
        //   certificateUrl: '',
        //   certificateCode: '',
        //   endTime: '',
        //   startTime: ''
        // }
        industryTypeCode: '',
        contactPerson: '',
        contactTel: '',
        contactEmail: '',
        areaCodeList: [],
        address: '',
        memo: '',
      },

      // 新增/编辑表单，表单规则校验
      infoFormRules: editRules,
      foundation,
      orgId: this.$store.getters.orgNumId,
      ADD, EDIT, DETAIL, showNameRules, showNoRules
    };
  },

  created() {
    this.getFwsType()
    // this.getExternalServiceProvider()
    if (this.infoType == EDIT) {
      this.getDetailInfo()
      let infoFormTitle = this.$copyDeep(editTitle)
      infoFormTitle.forEach(item => {
        if (item.prop == 'creditCode') {
          item.disabled = true
        }
      })
      this.infoFormTitle = infoFormTitle
    } else {
      this.getSystemInfoOk = true
      this.infoFormTitle = this.$copyDeep(editTitle)
    }
    // else {
    // 	this.infoFormData.isShowTitle = true // 表单title展示
    // }
  },

  components: {
    AreaSelection,
    UploadImg,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },

  computed: {},

  methods: {
    addCertificates() {
      console.log('addCertificates')
      this.infoFormData.certificates.push({
        key: this.$uuid(),
        certificateName: '',
        certificateUrl: [],
        certificateCode: '',
        times: [],
        fileList: [],
      })
      // let index = this.infoFormData.certificates.length - 1
      // console.log('this.$refs.formInfo.$children[0]', index, this.$refs.formInfo.$children[0])
      // this.$nextTick(() => {
      //   this.$refs.formInfo.$children[0].clearValidate(`certificates`)
      // })
    },
    // 获取详情
    getDetailInfo() {
      console.log('getDetailInfo')
      ApiServiceProvider.externalServiceProviderDetail({ id: this.id }).then((res) => {
        console.log('getDetailInfo-res', res)
        let infoFormData = res
        // 处理详细地址信息
        if (infoFormData.address.includes('$')) {
          let address = res.address.split('$')
          infoFormData.address = address[address.length - 1]
        }
        // 证书信息
        if (infoFormData.certificates && infoFormData.certificates.length > 0) {
          // infoFormData.certificateUrl = [{url: infoFormData.certificates.certificateUrl}]
          // infoFormData.certificates.forEach((e, i) => {
          //   let data = {
          //     key: this.$uuid(),
          //     // certificateName: e.certificateName || '',
          //     certificateUrl: [{url: e.certificateUrl || ''}],
          //     // certificateCode: e.certificateCode || '',
          //     // times: [e.startTime, e.endTime],
          //     fileList: []
          //   }
          //   this.$set(infoFormData.certificates, i, data)
          // });
          infoFormData.certificates = infoFormData.certificates.map(e => {
            let data = {
              key: this.$uuid(),
              fileList: [],
              certificateName: e.certificateName || '',
              certificateUrl: e.certificateUrl ? [{ url: e.certificateUrl }] : [],
              certificateCode: e.certificateCode || '',
              times: []
            }
            if (e.startTime && e.endTime) {
              data.times = [e.startTime, e.endTime]
            }
            return data
          });
        }
        // if (infoFormData.businessLicense && infoFormData.businessLicense.length > 0) {
        //   infoFormData.test = [{url: infoFormData.businessLicense}]
        // }
        //证件照
        if (infoFormData.businessLicense && infoFormData.businessLicense.length > 0) {
          infoFormData.businessLicense = [{ url: infoFormData.businessLicense }]
        }
        // 处理位置信息
        infoFormData.areaCodeList = [
          infoFormData.province.areaName + '/' + infoFormData.province.areaId,
          infoFormData.city.areaName + '/' + infoFormData.city.areaId,
          infoFormData.county.areaName + '/' + infoFormData.county.areaId,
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
      // 表单内容校验
      this.$refs.formInfo.formValidate().then(async valid => {
        console.log('this.infoFormData', this.infoFormData)
        // 校验成功
        if (valid) {
          let infoFormData = this.$copyDeep(this.infoFormData)
          let { areaCodeList, address, contactEmail, contactPerson, contactTel, creditCode, industryTypeCode, memo, name } = infoFormData
          let reqData = {
            name,
            address,
            contactEmail,
            contactPerson,
            contactTel,
            creditCode,
            industryTypeCode,
            areaCodeList,
            memo,
          }
          // 营业执照
          reqData.businessLicense = infoFormData.businessLicense.map(e => {
            return e.url
          })[0];
          // 证书
          if (infoFormData.certificates && infoFormData.certificates.length > 0) {
            reqData.certificates = infoFormData.certificates.map(e => {
              return {
                certificateName: e.certificateName,
                certificateUrl: (e.certificateUrl && e.certificateUrl.length > 0 && e.certificateUrl[0].url) || '',
                certificateCode: e.certificateCode,
                startTime: (e.times && e.times.length > 0 && e.times[0]) || "",
                endTime: (e.times && e.times.length > 0 && e.times[1]) || "",
              }
            });
          }
          // 位置信息
          function splitArea(cityType, nameType) {
            return infoFormData.areaCodeList[cityType].split('/')[nameType]
          }
          reqData.province = { areaId: splitArea(0, 1), areaName: splitArea(0, 0) },
            reqData.city = { areaId: splitArea(1, 1), areaName: splitArea(1, 0) },
            reqData.county = { areaId: splitArea(2, 1), areaName: splitArea(2, 0) }

          console.log('reqData', reqData)
          // 新增
          if (this.infoType == ADD) {
            console.log('layerConfirm-add', reqData)
            await ApiServiceProvider.externalServiceProviderCreate(reqData).then((res) => {
              console.log('layerConfirm-res', res)
              this.$emit('addSuccess')
              this.$message({
                message: '提交成功！',
                type: 'success',
              })
            }).catch((err) => {
              console.log('err', err)
              this.$message.error(err.errMsg || '提交失败！')
            })

            // 编辑
          } else {
            console.log('layerConfirm-edit', reqData)
            reqData.id = this.id
            await ApiServiceProvider.externalServiceProviderUpdate(reqData).then((res) => {
              this.$emit('editSuccess')
              this.$message({
                message: '提交成功！',
                type: 'success',
              })
            }).catch((err) => {
              console.log('err', err)
              this.$message.error(err.errMsg || '提交失败！')
            })
          }
          // 校验失败
        } else {
          this.$message.error('填写不符合规范，请检查后重试！')
        }
      })
    },
    // deleteFile() {
    //   this.infoFormData.certificates[0].certificateName = ''
    //   this.infoFormData.certificates[0].certificateUrl = ''
    // },
    // 预览
    handlePictureCardPreview(file) {
      this.showImgList = [file.certificateUrl]
      this.showViewer = true
    },
    certificateNoInputHandler(index) {
      console.log('index', index);
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/; // 包含中文、英文、数字、所有标点符号以及所有其他符号
      // const regex = /^[a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/; // 包含英文、数字、所有标点符号以及所有其他符号
      if (!regex.test(this.infoFormData.certificates[index].certificateCode)) {
        this.infoFormData.certificates[index].certificateCode = this.infoFormData.certificates[index].certificateCode.replace(
          /[^\u4e00-\u9fa5a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]/g, // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、所有标点符号和所有其他符号的字符串
          // /[^\a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]/g, // 包含英文、数字、所有标点符号以及所有其他符号
          ""
        );
      }
    },
    certificateNameInputHandler(index) {
      console.log('index', index)
      const regex = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; // 仅支持中文、英文字母、数字、下划线（_）、短划线（-）、at（@）和英文圆括号（()）
      if (!regex.test(this.infoFormData.certificates[index].certificateName)) {
        // 如果输入的值包含其他字符，则替换为只包含中文、英文、数字、特殊符号的字符串
        this.infoFormData.certificates[index].certificateName = this.infoFormData.certificates[index].certificateName.replace(
          /[^\u4e00-\u9fa5a-zA-Z0-9_\-@()]/g,
          ""
        );
      }
    },
    treeChange() { },
    initData() {
      this.$refs.formInfo.$children[0].clearValidate() // 清空校验
      // 清空数据
      this.infoFormData = {
        dishTypeName: '',
        sort: undefined,
        dishTypeId: ''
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
    // 文件上传前执行, 文件大小(12)单位M, 文件类型([.json,.word])
    fileBeforeUpload(file, eventName, fileMaxSize, fileTypes) {
      // this.$emit(`fileBeforeUpload_${eventName}`, file, eventName, fileMaxSize, fileTypes)
      if (!file) {
        return false
      }
      console.log('fileBeforeUpload')
      // 如果需要文件大小校验
      if (fileMaxSize) {
        const size = Math.floor((file.size / 1024 / 1024) * 100) / 100 // 文件大小校验
        if (size > fileMaxSize) {
          console.log('文件大小不符合')
          this.$message.error(`文件大小不符，请上传${fileMaxSize}M大小内文件！`)

          return false
        }
      }
      if (fileTypes) {
        const fileTypesArr = fileTypes.split(',')
        const isTypeOk = fileTypeCheck(fileTypesArr, file.name) // 文件格式校验
        console.log('fileTypesArr', fileTypesArr, isTypeOk, file.name)
        if (!isTypeOk) {
          this.$message.error(`文件格式不符，请上传${fileTypes}格式的文件！`)

          return false
        }
      }

      return true
    },
    // 上传失败
    // fileError(file) {
    //   console.log('上传失败', file);
    //   // this.infoFormData.pic.push({id: 2, name: '222', url: 'https://img0.baidu.com/it/u=161240736,2916109988&fm=253&fmt=auto&app=138&f=JPEG?w=472&h=472'})
    // },
    // 文件删除
    fileRemove(prop, file) {
      console.log('文件删除', file);
      const index = this.infoFormData[prop].findIndex((e, i) => {
        return e.uid == file.uid;
      });
      console.log('文件删除-index', index);
      if (index != -1) {
        this.infoFormData[prop].splice(index, 1);
      }
      console.log('this.infoFormData', this.infoFormData);
    },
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
      // this.infoFormData.certificates[index].certificateUrl = [];
      this.infoFormData.certificates[index].certificateUrl.splice(0, 1);
      // this.infoFormData.certificates[index].uid = '';
      // }
    },
    fileChange1() {
      console.log('>>>>')
    },
    fileChange() {
      console.log('fileChange123213213')
    },
    // 删除证书
    certificatesRemove(index) {
      this.infoFormData.certificates.splice(index, 1);
    },
    // 上传成功
    fileSuccess(prop, res, file, fileList) {
      console.log('fileSuccessDrive', res, file, fileList);
      // this.$refs.driveInfo.$refs.drive[0].clearFiles() // 清空上传列表,用于直接再次上传
      if (res && res.code == '0') {
        if (fileList.every(item => item.status == 'success')) {
          fileList.forEach(e => {
            // 新提交的文件
            if (e.response) {
              const newFile = { uid: e.uid, url: e.response.data.uri };
              if (!this.infoFormData[prop]) {
                this.infoFormData[prop] = [];
              }
              this.infoFormData[prop].push(newFile);
            }
          });

          console.log('this.infoFormData', this.infoFormData);
        }
      } else {
        this.$message({
          message: `文件上传失败!`,
          type: 'error'
        });
      }
    },
    // 上传成功
    fileSuccess1(res, file, fileList, index) {
      console.log('fileSuccessDrive1', res, file, fileList);
      // this.$refs.driveInfo.$refs.drive[0].clearFiles() // 清空上传列表,用于直接再次上传
      if (res && res.code == '0') {
        if (fileList.every(item => item.status == 'success')) {
          fileList.forEach(e => {
            // 新提交的文件
            if (e.response) {
              const newFile = { uid: e.uid, url: e.response.data.uri };
              // this.infoFormData.certificates[index].uid = e.uid
              // this.infoFormData.certificates[index].certificateUrl = e.response.data.uri
              this.infoFormData.certificates[index].certificateUrl.push(newFile)
              let name = this.getFilenameWithoutExtension(e.response.data.fileName)
              // this.infoFormData.certificates[index].certificateName = decodeURIComponent(name)
              this.$set(this.infoFormData.certificates[index], 'certificateName', decodeURIComponent(name))
              console.log('fileSuccess1', e, this.infoFormData.certificates)
              // this.infoFormData.files.push(newFile);
            }
          });
          console.log('this.infoFormData', this.infoFormData);
        }
      } else {
        this.$message({
          message: `文件上传失败!`,
          type: 'error'
        });
      }
    },
    // 上传失败
    fileError(res) {
      console.log('上传失败', res);
      this.$message.error(res.msg || '上传失败');
      // this.infoFormData.pic.push({id: 2, name: '222', url: 'https://img0.baidu.com/it/u=161240736,2916109988&fm=253&fmt=auto&app=138&f=JPEG?w=472&h=472'})
    },
    // fileError1(res, file, fileList, index) {
    //   console.log('fileError1')
    // },
    // 取文件名
    getFilenameWithoutExtension(filename) {
      const lastDotIndex = filename.lastIndexOf('.');
      if (lastDotIndex === -1) return filename.trim(); // 没有找到点，可能没有扩展名
      return filename.substring(0, lastDotIndex).trim();
    },
    // 服务商类型
    getFwsType() {
      ApiServiceProvider.getDictionaryValueList({ dictionaryCode: 'industry_type' }).then(res => {
        console.log('getFwsType', res)
        let list = res.map(e => {
          return {
            label: e.enumName,
            data: e.enumValue
          }
        })
        this.$formDesDyn(this.infoFormTitle, 'industryTypeCode', list);
      })
    },
  },
  beforeDestroy() {
    console.log('beforeDestroy')
    this.initData()
  }
}

</script>
<style lang='scss' scoped>
.service-provider-edit-wrap {
  ::v-deep .el-input--suffix .el-input__inner {
    padding-right: 70px;
  }

  ::v-deep .material .el-button--text {
    color: #0366D6;
    font-family: PingFangSC-Medium;
    font-size: 14px;
  }

  ::v-deep .el-upload {
    text-align: left;
  }

  .file-wrap {}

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
        color: #0366D6;
      }
    }

    .info-module {
      display: flex;
      align-items: center;
      margin-bottom: 20px;

      // .label {
      //   min-width: 70px;
      //   font-size: 14px;
      // }
      .value {
        display: flex;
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
          object-fit: contain;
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
<style lang="scss">
.service-provider-edit-wrap {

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

  .info-module .value .el-form-item__content {
    flex: 1;
    margin-left: 0px !important;
    // margin-bottom: 20px;
  }
}
</style>