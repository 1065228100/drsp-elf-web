<template>
  <div class="app-container main-page client-page contentSetting">
    <!-- <div class="client-station-select">
      <div class="client-stations-component">
        <div class="station-title" style="padding-left: 16px;">工单类型</div>
        <div class="ordertab">
          <div class="ordertab-item" :class="{ 'ordertab-item-title-active': item.key == queryForm.orderType }"
            v-for="item in orderTabList" :key="item.key" @click="changeTab(item.key)">
            <div class="ordertab-item-title">
              {{ item.label }}
            </div>
          </div>
        </div>
      </div>
    </div> -->
    <PageTitle title="全部时效" style="padding: 20px;"></PageTitle>
    <div class="page-content">
      <!-- <div class="station-title" style="padding-top: 5px;">当前数据：{{ keyToLabel(queryForm.orderType, orderTabList) }}</div> -->
      <div class="filter-line-container">
        <el-form size="small" :model="queryForm" ref="queryRef" :inline="true">
          <FormSelect :clearable="false" v-model="queryForm.orderType" :options="orderTabList" />
          <FormSelect :clearable="false" v-if="queryForm.orderType != 4" v-model="queryForm.customerId"
            :options="repairList" placeholder="请选择客户名称">
          </FormSelect>
          <FormSelect :clearable="false" v-if="queryForm.orderType != 3" v-model="queryForm.priorityLevel"
            :options="orderPriorityList"></FormSelect>
          <el-form-item>
            <el-button style="vertical-align: middle" size="small" type="primary" :disabled="tableLoading"
              @click="getTimelinessConfig()">
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div v-if="showEdit">
        <template v-if="!isEdit">
          <el-button style="vertical-align: middle;margin-bottom: 10px;" size="small" type="primary"
            @click="() => edit()">编辑</el-button>
        </template>
        <template v-else>
          <el-button style="vertical-align: middle;margin-bottom: 10px;" size="small"
            @click="() => cancel()">取消</el-button>
          <el-button :loading="btnLoading" style="vertical-align: middle;margin-bottom: 10px;" size="small" type="primary"
            @click="() => submit()">确定</el-button>
        </template>
      </div>
      <elf-table :column-rules="tableRules" :data="list" bold-head align="left" class="page-table"
        :loading="tableLoading">
        <template slot-scope="{ row }" slot="label">
          <div v-if="row.status == 'READY_DISPATCH'" style="transition: all 0.3s ease-in-out;">
            <el-tag style="color: #702BD0;border-color: #702BD0;background:#F8F0FF;">
              待派单
            </el-tag>
            <el-tag style="color: #FA561C;border-color: #FA561C;background:#FFE2E8;">
              已退单
            </el-tag>
          </div>
          <el-tag v-else :style="{ color: row.color, background: row.tagBack, borderColor: row.color }">
            {{ row.label }}
          </el-tag>
        </template>
        <template slot-scope="{ row }" slot="responseTime">
          <p>{{ row.slaText }}响应时间：</p>
          <el-input-number :controls="false" v-model="row.responseTime" :disabled="!isEdit" style="width: 150px;" :min="1"
            label="描述文字" :step="1" step-strictly></el-input-number>
          <span style="margin-left: 4px;">分钟</span>
        </template>
        <template slot-scope="scope" slot="remindTime">
          <p>响应时间之前：</p>
          <el-input-number :controls="false" v-model="scope.row.remindTime" :disabled="!isEdit" style="width: 150px;"
            :min="1" label="描述文字" :step="1" step-strictly :max="list[scope.index].responseTime"></el-input-number>
          <span style="margin-left: 4px;">分钟</span>
        </template>
        <template slot-scope="{ row }" slot="pushFlag">
          <el-switch v-model="row.pushFlag" :disabled="!isEdit" />
        </template>
        <template slot-scope="{ row }" slot="tip">
          <div class="fc">
            <i class="el-icon-warning"></i>
            <div style="margin-left: 5px;" v-html="row.tip"></div>
          </div>
        </template>
      </elf-table>
    </div>
  </div>
</template>

<script>
import ElfTable from '@/components/elfTable/index'
import { keyToLabel, orderPriorityList, timelinesstableRules, OrderStatus } from "./formdes"
import { FormSelect, FormInput } from "@/components/form"
import ApiTimeliness from "@/apis/timeliness"
import PageTitle from '@/components/pageTitle'

export default {
  name: '',
  components: { ElfTable, FormSelect, FormInput, PageTitle },
  data() {
    return {
      orderPriorityList,
      repairList: [],//客户列表
      orderTabList: [
        { key: 1, label: '维修单' },
        // { key: 3, label: '巡检单' },
        // { key: 2, label: '工程单' },
        // { key: 4, label: '事项单' },
      ],
      queryForm: {
        priorityLevel: 'NORMAL',
        customerId: '',
        orderType: 1,
      },
      tableRules: timelinesstableRules,
      list: [],
      tempList: [],
      tableLoading: false,
      isEdit: false,
      btnLoading: false,
    }
  },
  created() {
    this.getRepairList()
  },
  computed: {
    ///按钮 - 是否展示按钮的控制权限
    filterHandles() {
      let permissions = []
      if (this.$route.meta && this.$route.meta.permissions) {
        permissions = this.$route.meta.permissions || []
      }
      return permissions
    },
    showEdit() {
      return this.filterHandles.includes('edit')
    }

  },
  methods: {
    //获取客户列表
    async getRepairList() {
      this.tableLoading = true
      this.btnLoading = true
      const res = await ApiTimeliness.getRepairList({ parentId: 0 })
      res.result.forEach(item => {
        item.key = item.id
        item.label = item.name
      })
      if (res.result && res.result.length > 0 && res.result[0].key) {
        this.queryForm.customerId = res.result[0].key
      }
      this.repairList = res.result
      this.getTimelinessConfig()
    },
    //获取工单时效信息配置
    async getTimelinessConfig() {
      this.tableLoading = true
      this.btnLoading = true
      const params = { ...this.queryForm }
      if (this.queryForm.orderType == 3) delete params.priorityLevel
      if (this.queryForm.orderType == 4) delete params.customerId
      const { result } = await ApiTimeliness.getTimelinessConfig(params)
      const list = []
      result.forEach(item => {
        if (!item.responseTime) item.responseTime = 240
        if (!item.remindTime) item.remindTime = 30
        item = {
          ...item,
          ...OrderStatus[item.status] || {}
        }
        list.push(item)
      })
      this.tableLoading = false
      this.btnLoading = false
      this.list = list
    },
    //切换tab
    changeTab(key) {
      if (this.queryForm.orderType === key) return
      this.queryForm.orderType = key
      this.getTimelinessConfig()
    },

    edit() {
      this.isEdit = true
      this.tempList = JSON.parse(JSON.stringify(this.list))
    },
    cancel() {
      this.list = this.tempList
      this.tempList = []
      this.isEdit = false
    },
    async submit() {
      // 提交
      try {
        this.btnLoading = true
        const _params = { ...this.queryForm }
        if (this.queryForm.orderType == 3) delete _params.priorityLevel
        if (this.queryForm.orderType == 4) delete _params.customerId
        const params = {
          ..._params,
          configs: []
        }
        this.list.forEach(item => {
          if (this.hasDecimal(item.responseTime) || this.hasDecimal(item.remindTime)) {
            const errMsg = `${item.label}状态中的时间不能为空`
            throw ({ hasDecimal: true, errMsg })
          }
          if (item.responseTime <= item.remindTime) {
            const errMsg = `${item.label}状态中的提醒时间需小于${item.slaText}响应时间`
            throw ({ hasDecimal: true, errMsg })
          }
          params.configs.push({
            status: item.status,
            responseTime: item.responseTime,
            remindTime: item.remindTime,
            pushFlag: item.pushFlag
          })
        })
        await ApiTimeliness.setTimelinessConfig(params)
        this.tempList = []
        this.getTimelinessConfig()
        this.btnLoading = false
        this.cancel()
      } catch (err) {
        err.errMsg && this.$message.error(err.errMsg)
        if (err.hasDecimal) {
          this.btnLoading = false
        } else {
          this.btnLoading = false
          this.cancel()
        }
      }
    },
    keyToLabel(k, a) {
      return keyToLabel(k, a)
    },
    // 使用正则表达式判断是否包含小数点
    hasDecimal(str) {
      if (/[\d]*\.[\d]+/.test(str)) {
        return true
      }
      if (!str) {
        return true
      }
      return false
    },
  }
}
</script>
<style scoped lang="scss">
.client-stations-component {

  //min-height: 600px;
  //overflow: hidden;
  .station-title {
    font-size: 18px;
    font-weight: bold;
    padding: 0;
    padding-bottom: 10px;
    padding: 20px 20px 10px;
  }
}

.client-page {
  padding: 0;
  position: relative;

  .station-title {
    font-size: 18px;
    font-weight: bold;
    padding: 0;
    padding-bottom: 10px;
    padding: 20px 20px 10px;
    padding-left: 0;
  }

  .client-station-select {
    border-right: 1px solid #ccc;
    //border-right: 1px solid #ccc;
    float: left;
    width: 200px;
    height: calc(100vh - 58px);

    /*定义滚动条轨道 内阴影+圆角*/
    &::-webkit-scrollbar-track {
      //box-shadow: inset 0 0 6px #f5f6f7;
      border-radius: 5px;
      background-color: #f5f6f7;
    }

    /*定义滚动条高宽及背景*/
    &::-webkit-scrollbar {
      width: 5px;
    }

    /*定义滚动条滑块*/
    &::-webkit-scrollbar-thumb {
      background-color: #606266;
      border-radius: 5px;
    }
  }

  .page-content {
    overflow-y: auto;
    box-sizing: border-box;
    padding: 16px;
    padding-top: 0;

    d .operation-line {
      padding: 10px 20px;
      border-bottom: 1px solid #ccc;
    }

    position: relative;
    // margin-left: 200px;

    .table-box {
      padding: 20px;
    }
  }
}

.ordertab-item-title {
  width: 100%;
  height: 40px;
  line-height: 40px;
  text-align: right;
  box-sizing: border-box;
  padding-right: 50px;
  color: #606266;
  cursor: pointer
}

.ordertab-item-title-active {
  background-color: #F1F5FF;
  color: #1E98D7;
}

.fbc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.fc {
  display: flex;
  align-items: center;
}

.page-table {
  padding: 0;
}
</style>
