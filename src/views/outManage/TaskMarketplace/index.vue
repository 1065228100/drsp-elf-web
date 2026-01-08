<!-- 众包广场 -->
<template>
  <div class="task-marketplace main-page monitor-process-page">
    <!-- 顶部banner -->
    <div class="banner">
      <div class="banner-content">
        <h1>众包广场</h1>
        <p>让您找到更优质的项目</p>
      </div>
    </div>

    <!-- 搜索区域 -->
    <div class="container">
      <div class="search-section">
        <div class="search-title">项目搜索</div>
        <div class="search-subtitle">即刻搜索你想找项目</div>
        <div class="search-box">
          <el-input v-model="searchForm.name" clearable placeholder="输入关键字" class="search-input">
            <el-button slot="append" type="primary" @click="searchList">搜索</el-button>
          </el-input>
          <span class="search-or" v-hasPermission="'publishTask'">或</span>
          <el-button type="primary" @click="goToPublish" v-hasPermission="'publishTask'">发布</el-button>
          <el-button type="primary" plain @click="goToMyApplications" v-hasPermission="'myApplications'"
            >我的申请</el-button
          >
        </div>
      </div>

      <!-- 列表区域 -->
      <div class="list-section">
        <el-table
          v-loading="loading"
          :data="tableList"
          style="width: 100%"
          :header-cell-style="{
            background: '#f5f7fa',
            color: '#606266',
            fontWeight: 600,
            fontSize: '14px',
            padding: '20px 8px'
          }"
          :cell-style="{
            padding: '24px 0px',
            overflow: 'hidden'
          }"
        >
          <el-table-column label="编号" min-width="220">
            <template slot-scope="{ row, $index }">
              <div v-if="$index < 3" class="new-tag">NEW</div>
              <span>{{ row.orderNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="providerName" label="发布商" min-width="220" :show-overflow-tooltip="true" />
          <el-table-column prop="name" label="名称" min-width="180" :show-overflow-tooltip="true" />
          <el-table-column prop="statusDesc" label="分包内容" min-width="180" :show-overflow-tooltip="true" />
          <el-table-column label="工期" min-width="240" :show-overflow-tooltip="true">
            <template slot-scope="{ row }">
              <span>{{ row.startTime | formatTime }} ~ {{ row.endTime | formatTime }}</span>
            </template>
          </el-table-column>
          <el-table-column label="发布价格" width="120">
            <template slot-scope="{ row }">
              <span class="price-text">{{ row.crowdSourcingBudget }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="statusDesc" label="状态" width="100">
            <template slot-scope="{ row }">
              <FlowTag :status="row.status" :typeList="crowdSourcingOrderStatusMap" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template slot-scope="{ row }">
              <el-button type="primary" class="check-btn" @click="applyTask(row)">查看申请</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="searchForm.page"
            :page-sizes="[10, 20, 30, 50]"
            :page-size="searchForm.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            background
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { crowdSourcingOrderStatusMap } from '@/utils/enum'
import FlowTag from '@/views/warehouseConfiguration/collaborativeManagement/components/FlowTag.vue'
import { getCrowdSourcingSquare } from '@/apis/outManage'
import { mapGetters } from 'vuex'
import dayjs from 'dayjs'
export default {
  name: 'TaskMarketplace',
  components: {
    FlowTag
  },
  data() {
    return {
      crowdSourcingOrderStatusMap,
      searchForm: {
        name: '',
        page: 1,
        pageSize: 10
      },
      loading: false,

      // 模拟数据
      tableList: [],
      total: 0
    }
  },
  computed: {
    ...mapGetters(['orgNumId'])
  },
  created() {
    this.loadData()
  },
  filters: {
    formatTime(val, format = 'YYYY-MM-DD') {
      return val ? dayjs(+val).format(format) : '--'
    }
  },
  methods: {
    // 搜索
    searchList() {
      this.searchForm.page = 1
      this.loadData()
    },

    // 加载数据
    async loadData() {
      if (this.loading) return

      this.loading = true
      try {
        // 模拟异步加载数据

        // 这里应该是实际的API调用
        const { result, total } = await getCrowdSourcingSquare({
          name: this.searchForm.name,
          page: this.searchForm.page,
          pageSize: this.searchForm.pageSize,
          providerId: this.orgNumId
        })
        this.tableList = result
        this.total = total
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
        console.error('加载数据失败:', error)
      } finally {
        this.loading = false
      }
    },

    // 重置搜索
    resetSearch() {
      this.searchForm = {
        keyword: '',
        status: ''
      }
    },

    // 跳转到发布页面
    goToPublish() {
      this.$router.push('/myPublishedTasks')
    },

    // 跳转到我的申请页面
    goToMyApplications() {
      this.$router.push('/myApplications')
    },

    // 申请众包
    applyTask(row) {
      this.$confirm('请通过移动端进行操作', '提示', {
        confirmButtonText: '确定',
        showCancelButton: false,
        type: 'warning'
      })
    },

    // 处理分页大小变化
    handleSizeChange(newSize) {
      this.pageInfo.size = newSize
      this.loadData()
    },

    // 处理当前页变化
    handleCurrentChange(newPage) {
      this.pageInfo.current = newPage
      this.loadData()
    }
  }
}
</script>

<style lang="scss" scoped>
.task-marketplace {
  background: #f5f7fa;
  height: 100%;
  display: flex;
  flex-direction: column;

  .banner {
    height: 200px;
    background: linear-gradient(135deg, #2468f2 0%, #0044c5 100%);
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: center;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 60%;
      height: 100%;
      background-image: url('/images/crowdsource-banner.png');
      background-size: contain;
      background-position: right center;
      background-repeat: no-repeat;
      opacity: 0.1;
    }

    .banner-content {
      position: relative;
      z-index: 2;
      padding: 50px 0;
      color: #fff;
      width: 1400px;
      margin: 0 40px;

      h1 {
        font-size: 28px;
        font-weight: 600;
        margin-bottom: 12px;
        letter-spacing: 1px;
      }

      p {
        font-size: 16px;
        opacity: 0.9;
        letter-spacing: 0.5px;
      }
    }
  }

  .container {
    // max-width: 1400px;
    // width: 1400px;
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .search-section {
    // margin: -40px 40px 0;
    background: #fff;
    padding: 30px 60px;
    // border-radius: 8px;
    // box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    position: relative;
    z-index: 10;

    .search-title {
      font-size: 20px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }

    .search-subtitle {
      font-size: 14px;
      color: #909399;
      margin-bottom: 24px;
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 16px;

      .search-input {
        width: 500px;

        :deep(.el-input__inner) {
          height: 40px;
          line-height: 40px;
          border-radius: 4px;
        }

        :deep(.el-input-group__append) {
          background-color: #2468f2;
          border-color: #2468f2;
          color: #fff;
          padding: 0 20px;
        }
      }

      .search-or {
        color: #909399;
      }

      .el-button {
        height: 40px;
        padding: 0 20px;
      }
    }
  }

  .list-section {
    // margin: 24px 40px;
    background: #fff;
    padding: 24px;
    // border-radius: 8px;
    // box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

    :deep(.el-table) {
      border: none;

      &::before {
        display: none;
      }

      th {
        background-color: #f5f7fa;
        color: #606266;
        font-weight: 500;
        font-size: 14px;
        padding: 12px 0;
        border-bottom: 1px solid #ebeef5;
      }

      td {
        padding: 16px 0;
        border-bottom: 1px solid #ebeef5;
      }

      .el-loading-mask {
        background-color: rgba(255, 255, 255, 0.9);
      }

      .cell {
        overflow: visible;
      }
    }

    .price-text {
      color: #ff4d4f;
      font-weight: 500;
    }

    .check-btn {
      padding: 7px 15px;
      font-size: 14px;
    }

    .pagination-container {
      padding: 20px 24px 0;
      margin-top: 20px;
      text-align: right;
    }
  }
}

.new-tag {
  background: #ff6b00;
  color: #fff;
  padding: 2px 22px;
  border-radius: 2px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.5;
  position: absolute;
  z-index: 1;
  left: -15px;
  top: 10px;
  // 旋转
  transform: rotate(-45deg);
}
</style>
