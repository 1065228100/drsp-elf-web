<template>
  <div>
    <BackToLastPage class="backToLastPage" ref="backToLastPage" title="服务站绩效设定页面" :lastPageUrl="backUrl" />
    <div class="serviceSetting">
      <el-tabs
        class="orderType"
        v-model="orderType"
        type="card"
        @tab-click="changeOrderType"
        :before-leave="beforeChangeTabs"
      >
        <el-tab-pane label="维修单" name="1">
          <slot name="commonContent"></slot>
        </el-tab-pane>
        <el-tab-pane label="工程项目" name="2">
          <slot name="commonContent"></slot>
        </el-tab-pane>
        <el-tab-pane label="巡检单" name="3">
          <slot name="commonContent"></slot>
        </el-tab-pane>
        <el-tab-pane label="事项单" name="4">
          <slot name="commonContent"></slot>
        </el-tab-pane>
        <el-tab-pane label="上门费" name="5">
          <slot name="commonContent"></slot>
        </el-tab-pane>
      </el-tabs>

      <div class="btn">
        <template v-if="edit">
          <el-button size="small" type="primary" @click="confirm">确定</el-button>
          <el-button size="small" @click="cancel">取消</el-button>
        </template>
        <el-button v-else size="small" type="primary" @click="edit = true">编辑</el-button>
      </div>
      <p>
        服务站单独设定系数比例，通过【服务站基础绩效值】转换成【服务站基础绩效章】，便于服务商根据服务站的差异进行绩效设定
      </p>
      <!-- 表格 -->
      <el-table :data="tableData" height="80%" style="width: 100%; margin-top: 20px" v-loading="tableLoading">
        <el-table-column width="100" type="index" label="编号" :show-overflow-tooltip="true"></el-table-column>
        <el-table-column prop="type" label="指标类型">
          <template slot-scope="{ row }">
            {{ row.type == 0 ? '设定' : '基础' }}
          </template>
        </el-table-column>
        <el-table-column prop="name" :show-overflow-tooltip="true" label="指标名称">
          <template slot-scope="{ row }">
            {{ row.name + row.standard || '' }}
          </template>
        </el-table-column>
        <el-table-column prop="originalScore" :show-overflow-tooltip="true" width="180" label="基础绩效值C\K（分）">
        </el-table-column>
        <el-table-column prop="factor" label="服务站系数">
          <template slot-scope="{ row }">
            <div style="white-space: nowrap">
              <el-input-number
                style="width: 100px; margin-right: 10px"
                size="mini"
                :disabled="!edit"
                v-model="row.factor"
                step-strictly
                controls-position="right"
                @change="handleChange"
                :min="1"
                :max="9999"
              ></el-input-number
              >%
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="服务站—基础绩效值（H）" width="220">
          <template slot-scope="{ row }">
            {{ row.factor ? Math.round(row.originalScore * (row.factor / 100) * 10000) / 10000 : 0 }}
          </template>
        </el-table-column>
      </el-table>
      <!-- 表格 -->
    </div>
  </div>
</template>

<script>
import ApiOrder from '@/apis/order'
import BackToLastPage from '@/components/backToLastPage/index'
export default {
  name: 'serviceSetting',
  components: { BackToLastPage },
  props: {},
  data() {
    return {
      orderType: '1',
      edit: false,
      tableData: [],
      tableLoading: false
    }
  },
  computed: {
    backUrl() {
      return this.$route.query.back || '/configManage/ServicePerformance'
    },
    providerId() {
      return this.$route.query.providerId
    }
  },
  watch: {},
  created() {
    console.log(this.providerId)
    this.performanceProviderAPI()
  },
  methods: {
    beforeChangeTabs() {
      if (this.edit) {
        this.$message.info('编辑中，请先完成编辑')
        return false
      } else {
        return true
      }
    },
    changeOrderType() {
      if (this.edit) return
      this.edit = false
      this.performanceProviderAPI()
    },
    async confirm() {
      const typeContents = this.tableData.map((item) => {
        return {
          factor: item.factor,
          typeId: item.id
        }
      })
      try {
        await ApiOrder.performanceProviderTypeModifyAPI({
          providerId: this.providerId,
          typeContents
        })
        this.$message.success('编辑成功')
        this.edit = false
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      }
    },
    handleChange(value) {},
    // performanceProviderAPI
    async performanceProviderAPI() {
      try {
        this.tableLoading = true
        const res = await ApiOrder.performanceProviderAPI({
          providerId: this.providerId,
          orderType: this.orderType
        })

        this.tableData = res
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.tableLoading = false
      }
    },
    // 取消
    cancel() {
      this.edit = false
      this.performanceProviderAPI()
    }
  }
}
</script>
<style scoped lang="scss">
.backToLastPage {
  // position: fixed;
  // width: 100%;
}
.serviceSetting {
  margin: 20px 20px 10px 20px;
  // margin: 20px;
  padding: 20px;
  background-color: #fff;
  height: calc(100vh - 56px - 30px);
  overflow-y: auto;
  position: relative;
  .orderType {
    // position: relative;
  }
  .btn {
    position: absolute;
    right: 20px;
    top: 20px;
  }
}
</style>
