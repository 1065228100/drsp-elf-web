<template>
  <div class="project-publish" v-cLoading="loading">
    <el-form ref="publishRef" size="small" label-width="120px" :model="listForm" :rules="formRules">
      <el-form-item label="项目名称">
        <p>{{ orderName }}</p>
      </el-form-item>
      <el-form-item label="项目报价" prop="bidPrice">
        <el-input v-model="listForm.bidPrice" type="number">
          <i slot="prefix" class="">￥</i>
          <i slot="suffix">单位: 元</i>
        </el-input>
      </el-form-item>
      <el-form-item label="项目地址">
        <p>{{ address | getFullAddress }}</p>
      </el-form-item>
      <el-form-item label="计划工期" prop="duration">
        <el-date-picker
          type="daterange"
          v-model="dataRange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="工程概况" prop="desc">
        <el-input type="textarea" v-model="listForm.desc" placeholder="请输入工程改良" />
      </el-form-item>
      <el-form-item label="施工要求" prop="require">
        <el-input type="textarea" v-model="listForm.require" placeholder="请输入施工要求" />
      </el-form-item>
      <el-form-item label="报价期限" prop="validTime">
        <el-date-picker :picker-options="pickerOptions" v-model="listForm.validTime" />
      </el-form-item>
      <el-form-item label="相关文件" prop="attach">
        <process-upload class="process-upload" :process-list="processList" @onSubmitAttach="onSubmitAttach" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="publishOrder">发布需求</el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import Utils from '@/utils'
import dayjs from 'dayjs'
import ProcessUpload from '@/components/processUpload/index'
import ApiProcess from '@/apis/process'
import ApiProject from '@/apis/project'
import { ProcessProjectNodes } from '@/config/enums'
import { positiveNumberValidator } from '@/utils/validators'

const formRules = function() {
  return {
    bidPrice: { required: true, validator: positiveNumberValidator },
    duration: {
      required: true,
      validator: (rule, value, callback) => {
        if (!this.dataRange || !this.dataRange.length) {
          return callback(new Error('请选择计划工期'))
        }
        return callback()
      }
    },
    desc: { required: false },
    require: { required: false },
    validTime: { required: true, message: '请选择报价期限' },
    attach: {
      required: true,
      validator: (rule, value, callback) => {
        if (this.finishAttachList) {
          return callback()
        }
        return callback(new Error('尚有材料未上传'))
      },
      trigger: 'onSubmitAttach'
    }
  }
}

export default {
  name: 'projectPublish',
  components: { ProcessUpload },
  data() {
    return {
      formRules: formRules.call(this),
      loading: false,
      processList: [],
      attachList: [], //组件返回的文件列表
      finishAttachList: false,

      dataRange: [],
      listForm: {
        bidPrice: 0,
        desc: '',
        require: '',
        validTime: '' //报价有效期限
      },
      pickerOptions: {
        //范围一个月内
        disabledDate: function(time) {
          let timeStart = dayjs().valueOf()
          let timeEnd = dayjs()
            .add(30, 'day')
            .valueOf()
          return time.getTime() > timeEnd || time.getTime() < timeStart
        }
      }
    }
  },
  props: {
    orderNo: {
      type: String,
      required: true
    },
    orderName: String,
    address: String,
    defaultPrice: String | Number,
    defaultDesc: String
  },
  mounted() {
    this.listForm.bidPrice = Utils.li2yuan(this.defaultPrice)
    this.listForm.desc = this.defaultDesc
    this.queryProcessList()
  },
  methods: {
    onSubmitAttach(attach) {
      if (attach && attach.attachList) {
        this.attachList = attach.attachList
      }
      this.finishAttachList = !!attach.finish
    },
    //获取材料列表
    queryProcessList() {
      this.pageLoading = true
      ApiProcess.listGroup({ group: ProcessProjectNodes.PROJECT_OFFER_PRICE.key })
        .then((res) => {
          this.pageLoading = false
          this.processList = res[ProcessProjectNodes.PROJECT_OFFER_PRICE.paramsKey] || []
        })
        .catch((err) => {
          this.pageLoading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    //发布订单
    publishOrder() {
      this.$refs['publishRef'].validate((valid) => {
        if (valid) {
          this.loading = true
          const queryParams = { ...this.listForm, bidPrice: Utils.yuan2li(this.listForm.bidPrice) }
          queryParams.startTime = this.dataRange[0]
          queryParams.endTime = this.dataRange[1]
          queryParams.attachList = this.attachList
          queryParams.orderNo = this.orderNo
          ApiProject.orderPublish(queryParams)
            .then(() => {
              this.loading = false
              this.$message.success('工单发布成功')
              this.$emit('success')
            })
            .catch((err) => {
              this.loading = false
              err.errMsg && this.$message.error(err.errMsg)
            })
        }
      })
    }
  }
}
</script>

<style lang="scss">
.process-upload {
  /*padding: ;*/
  .elf-table-box {
    padding-right: 0;
    padding-left: 0;
  }
}
</style>
