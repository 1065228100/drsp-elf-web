<!--  结算模板   -->
<template>
  <el-dialog :title="title" :visible.sync="isShow" :width="width" custom-class="contentSettingDialog" @close="onCancel">
    <el-table :data="tableData" style="width: 100%" height="250">
      <el-table-column type="index" label="序号" width="100" />
      <el-table-column prop="customerTenantName" label="客户商" min-width="130" />
      <el-table-column prop="id" label="结算模板" min-width="130">
        <template slot-scope="{ row }">
          <el-select v-model="row.stTemplateId" filterable clearable style="width: 100%">
            <el-option
              v-for="item in getSettlementTemplateList(row)"
              :key="item.id"
              :value="item.id"
              :label="item.name"
            />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onConfirm('noTemplate')" size="small">不使用模版直接结算</el-button>
      <el-button @click="onCancel" size="small">取 消</el-button>
      <el-button type="primary" @click="onConfirm(false)" size="small">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getSettlementTemplateList } from '@/apis/settlementCenter'

export default {
  name: 'SettlementTemplateDialog',
  data() {
    return {
      settlementTemplateList: [], // 模板下拉列表
      stTemplateId: '' // 当前选择的模板id
    }
  },
  props: {
    title: {
      type: String
    },
    width: {
      type: String,
      default: '500px'
    },
    visible: {
      type: Boolean,
      default: false
    },
    data: {
      type: Array
    },
    providerId: {
      type: String
    }
  },
  watch: {
    visible(visible) {
      if (visible) {
        this.getSettlementTemplate()
      }
    }
  },
  methods: {
    async getSettlementTemplate() {
      const res = await getSettlementTemplateList({ providerId: this.providerId })
      // 筛选出正常使用的 和已经初始化的数据
      this.settlementTemplateList = (res || []).filter((item) => `${item.state}` === '1' && item.initialized)
    },
    onConfirm(isNoTemplate) {
      if (!isNoTemplate) {
        for (let i = 0; i < this.tableData.length; i++) {
          const data = this.tableData[i]
          if (!data.stTemplateId) {
            this.$message.error('请选择结算模板！')
            return false
          }
        }
      }
      this.$emit('confirm', isNoTemplate)
      this.onCancel()
    },
    /**
     * 点击取消
     */
    onCancel() {
      this.isShow = false
      this.$emit('cancel')
    },
    /**
     * 获取下拉列表
     * @param row
     */
    getSettlementTemplateList(row) {
      // return this.settlementTemplateList.filter((item) => item.customerOrgId === row.customerId)
      return this.settlementTemplateList
    }
  },
  computed: {
    isShow: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      }
    },
    tableData: {
      get() {
        return this.data
      },
      set(value) {
        this.$emit('update:data', value)
      }
    }
  }
}
</script>

<style scoped lang="scss"></style>
