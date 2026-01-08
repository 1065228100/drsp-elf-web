<template>
  <div class="informatization-equipment-details" v-loading="loading">
    <BackToLastPage ref="backToLastPage" title="器材详情" :lastPageUrl="lastPageUrl" />
    <div class="collapse contentSetting">
      <!-- 拆分记录 -->
      <div class="collapse-item">
        <div class="item-action fc" @click="togglePanel('split')">
          <span class="item-action-title">器材清单</span>
          <span class="record-count" v-if="splitList.length">({{ splitList.length }}条)</span>
          <i class="el-icon-arrow-right" :class="{ 'is-active': panelStatus.split }"></i>
        </div>
        <div class="item-content" :class="{ 'item-content-show': panelStatus.split }">
          <div class="table-wrapper">
            <!-- 查询表单 -->
            <el-form :inline="true" size="mini" :model="formInline" class="demo-form-inline">
              <el-form-item label="">
                <el-input clearable v-model="formInline.projectName" placeholder="项目名称"></el-input>
              </el-form-item>
              <el-form-item label="">
                <el-select clearable v-model="formInline.installStatus" placeholder="安装状态">
                  <el-option label="未安装" value="未安装"></el-option>
                  <el-option label="已安装" value="已安装"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="">
                <el-select clearable v-model="formInline.settledStatus" placeholder="结算状态">
                  <el-option label="未结算" value="未结算"></el-option>
                  <el-option label="已结算" value="已结算"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="">
                <el-input clearable v-model="formInline.takeFormCode" placeholder="领料单编号"></el-input>
              </el-form-item>
              <el-form-item label="">
                <el-input clearable v-model="formInline.entryStoreFormCode" placeholder="入库单编号"></el-input>
              </el-form-item>
              <el-form-item label="">
                <el-input clearable v-model="formInline.purchaseFormCode" placeholder="采购单编号"></el-input>
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="onSubmit">查询</el-button>
                <el-button type="" @click="onReset">重置</el-button>
              </el-form-item>
            </el-form>
            <el-table
              :data="splitList"
              border
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              :cell-style="{ padding: '12px 0' }"
            >
              <el-table-column
                v-for="item in splitTableRules"
                :key="item.prop"
                :sortable="item.sortable"
                :prop="item.prop"
                :label="item.label"
                :min-width="item.width"
                :show-overflow-tooltip="item['show-overflow-tooltip']"
                align="left"
                :formatter="item.formatter ? item.formatter : formatter"
              >
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>

      <!-- 使用记录 -->
      <div class="collapse-item">
        <div class="item-action fc" @click="togglePanel('use')">
          <span class="item-action-title">使用记录</span>
          <span class="record-count" v-if="useList.length">({{ useList.length }}条)</span>
          <i class="el-icon-arrow-right" :class="{ 'is-active': panelStatus.use }"></i>
        </div>
        <div class="item-content" :class="{ 'item-content-show': panelStatus.use }">
          <div class="table-wrapper">
            <el-table
              :data="useList"
              border
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
              :cell-style="{ padding: '12px 0' }"
            >
              <el-table-column
                v-for="item in useTableRules"
                :key="item.prop"
                :prop="item.prop"
                :label="item.label"
                :width="item.width"
                :sortable="item.sortable"
                :show-overflow-tooltip="item['show-overflow-tooltip']"
                align="left"
                :formatter="item.formatter ? item.formatter : formatter"
              >
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import BackToLastPage from '@/components/backToLastPage/index'

import PageTitle from '@/components/pageTitle'
import ApiOrder from '@/apis/order'

import { splitTableRules, useTableRules } from './components/formdes'
import ElfTable from '@/components/elfTable'
export default {
  name: 'informatizationEquipmentDetails',
  components: { ElfTable, PageTitle, BackToLastPage },
  props: {},
  data() {
    return {
      splitTableRules,
      useTableRules,
      splitList: [],
      useList: [],
      panelStatus: {
        split: true,
        use: true
      },
      loading: false,
      formInline: {}
    }
  },
  computed: {
    equipmentName() {
      return this.$route.query.equipmentName
    },
    brand() {
      return this.$route.query.brand
    },
    modelNumber() {
      return this.$route.query.modelNumber
    },
    lastPageUrl() {
      return this.$route.query.back || ''
    }
  },
  watch: {},
  created() {
    Promise.all([this.getInformatizationEquipmentSplitList(), this.getInformatizationEquipmentUseList()])
  },
  methods: {
    onReset() {
      this.formInline = {}
      this.onSubmit()
    },
    onSubmit() {
      this.getInformatizationEquipmentSplitList() // 查询
      this.getInformatizationEquipmentUseList() // 查询
    },
    async getInformatizationEquipmentSplitList() {
      try {
        this.loading = true
        const { result } = await ApiOrder.getInformatizationEquipmentSplitList({
          equipmentName: this.equipmentName,
          brand: this.brand,
          modelNumber: this.modelNumber,
          queryAllFlag: true,
          ...this.formInline
        })
        this.splitList = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    // getInformatizationEquipmentUseList
    async getInformatizationEquipmentUseList() {
      try {
        this.loading = true
        const { result } = await ApiOrder.getInformatizationEquipmentUseList({
          equipmentName: this.equipmentName,
          brand: this.brand,
          modelNumber: this.modelNumber,
          queryAllFlag: true,
          ...this.formInline
        })
        this.useList = result
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },
    formatter(row, column) {
      return [null, undefined, 'null', 'undefined', ''].includes(row[column.property]) ? '--' : row[column.property]
    },
    togglePanel(type) {
      this.panelStatus[type] = !this.panelStatus[type]
    }
  }
}
</script>

<style lang="scss" scoped>
.informatization-equipment-details {
  //   min-height: 100vh;

  .collapse {
    height: calc(89vh);
    overflow-y: auto;
    .collapse-item {
      margin-bottom: 16px;
      background: #fff;
      border-radius: 4px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

      &:last-child {
        margin-bottom: 0;
      }

      .item-action {
        display: flex;
        align-items: center;
        padding: 0 20px;
        height: 56px;
        cursor: pointer;

        &:hover {
          background: #f5f7fa;
        }

        i {
          margin-right: 8px;
          font-size: 18px;
          color: #409eff;

          &.el-icon-arrow-right {
            margin-left: auto;
            margin-right: 0;
            transition: transform 0.3s;

            &.is-active {
              transform: rotate(90deg);
            }
          }
        }

        .item-action-title {
          font-size: 16px;
          font-weight: 500;
          color: #303133;
        }

        .record-count {
          margin-left: 8px;
          font-size: 14px;
          color: #909399;
          font-weight: normal;
        }
      }

      .item-content {
        height: 0;
        overflow: hidden;
        // transition: all 0.3s;

        &.item-content-show {
          height: auto;
          margin: 0 20px;
        }
      }
    }
  }

  .table-wrapper {
    margin-top: 16px;

    :deep(.el-table) {
      border-radius: 4px;
      overflow: hidden;

      th {
        font-weight: 600;
      }

      td {
        color: #606266;
      }

      &::before {
        display: none;
      }
    }
  }
}
</style>
