<template>
  <div class="station-add-edit-component">
    <div class="form-box">
      <el-form label-width="140px" ref="formStation" :model="listStation" :rules="formRules">
        <el-form-item label="所属上级：" prop="parentName" v-if="listStation.parentName">
          <el-input disabled v-model="listStation.parentName" />
        </el-form-item>
        <el-form-item label="服务站(团队)名称：" prop="name">
          <el-input v-model="listStation.name" placeholder="请输入服务站点" />
        </el-form-item>
        <el-form-item label="负责人：" prop="adminId">
          <el-select placeholder="请选择负责人" v-model="listStation.adminId">
            <el-option v-for="(item, index) in employees" :key="index" :label="item.name" :value="item.userNo" />
          </el-select>
        </el-form-item>
        <el-form-item label="所在地址：" prop="address">
          <area-selection
            class="area-selection"
            :provinceId.sync="listStation.provinceId"
            :cityId.sync="listStation.cityId"
            :areaId.sync="listStation.areaId"
            v-model="stationAddress"
          />
        </el-form-item>
        <el-form-item label="详细地址：" prop="detailAddress">
          <el-input placeholder="请输入详细地址" type="textarea" v-model="listStation.detailAddress" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="tapSubmit">确定</el-button>
          <el-button type="default" @click="tapCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import ApiProvider from '@/apis/provider'
import AreaSelection from '@/components/areaSelection/index'
import Utils from '@/utils'
const initDialogForm = {
  name: '',
  adminId: '',
  parentName: '',
  provinceId: '',
  cityId: '',
  areaId: '',
  detailAddress: ''
}

const formRules = function () {
  return {
    name: [{ required: true, message: '请输入服务站点' }],
    adminId: [{ required: true, message: '请选择网点负责人' }],
    address: [
      {
        required: true,
        validator: (rules, value, callback) => {
          if (this.listStation.provinceId && this.listStation.cityId && this.listStation.areaId) {
            return callback()
          }
          return callback(new Error('请完整选择省市区'))
        }
      }
    ],
    detailAddress: [{ required: true, message: '请输入详细地址' }]
  }
}

export default {
  name: 'stationAddEdit',
  components: { AreaSelection },
  data() {
    return {
      formRules: formRules.call(this),
      listStation: { ...initDialogForm },
      employees: [],
      stationAddress: ''
    }
  },
  props: {
    dialogInfo: {
      type: Object,
      required: true
    },
    currentNodeId: {
      type: String,
      required: true
    }
  },
  mounted() {
    this.listStation = {
      ...initDialogForm,
      ...this.dialogInfo.stationInfo,
      provinceId: this.dialogInfo.stationInfo.province,
      cityId: this.dialogInfo.stationInfo.city,
      areaId: this.dialogInfo.stationInfo.area,
      detailAddress: Utils.getDetailAddress(this.dialogInfo.stationInfo.address)
    }
    this.queryRootEmployees()
  },
  methods: {
    tapCancel() {
      this.$emit('cancel')
    },
    queryRootEmployees() {
      this.loading = true
      ApiProvider.employeeParentList({ id: this.currentNodeId })
        .then((res) => {
          this.loading = false
          this.employees = res.result
        })
        .catch((err) => {
          this.loading = false
          err.errMsg && this.$message.error(err.errMsg)
        })
    },
    tapSubmit() {
      // this.$log('点击确认')

      this.$refs['formStation'].validate((valid) => {
        if (valid) {
          const queryPromise = this.dialogInfo.isEdit ? ApiProvider.providerUpdate : ApiProvider.providerAdd
          const params = { ...this.listStation }
          params.provinceInfo = this.stationAddress[0]
          params.cityInfo = this.stationAddress[1]
          params.areaInfo = this.stationAddress[2]
          queryPromise(params)
            .then(() => {
              this.loading = false
              this.$message.success(this.dialogInfo.isEdit ? '编辑成功' : '添加成功')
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

<style scoped lang="scss">
.station-add-edit-component {
  .el-select,
  .el-input {
    width: 280px;
    max-width: 280px;
  }
  .area-selection,
  .el-textarea {
    width: 500px;
  }
}
</style>
