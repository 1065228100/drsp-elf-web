<!--
 * @Descripttion: 审核/修订时添加参与人员
 * @Author: hehua
 * @Date: 2024-07-16 17:43:27
 * @LastEditors: hehua
 * @LastEditTime: 2024-07-16 18:52:13
-->
<template>
  <div class='addParticipation'>
    <div class="repairContainer-titleBox fbc">
      <p class="repairContainer-title">参与信息</p>
    </div>
    <FormSelect prop="taskTypeId" multiple style="width: 480px;" title="参与人员" v-model="engineerIds"
      :options="allEngineers" @change="engineersChange" />
    <div class="performance" v-if="selectEngineers && selectEngineers.length">
      <div class="performance-item fc" v-for="item in selectEngineers" :key="item.typeId">
        <p class="performance-title">{{ item.name }}</p>
        <p class="performance-score">{{ item.phone }}</p>
        <p class="performance-confirm" v-if="confirmObj(item.confirm)"
          :style="{ 'background-color': confirmObj(item.confirm).color }">
          {{ confirmObj(item.confirm).text }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { FormSelect } from '@/components/form'
import ApiOrder from "@/apis/order.js"
export default {
  name: 'AddParticipation',
  props: ['orderNo', 'status', 'orderDetail', 'moduleConfig'],
  components: { FormSelect },
  data() {
    return {
      engineerIds: [],//当前已经选择的工程师id
      allEngineers: [],//全部工程师列表
      selectEngineers: [],//当前已经选择的工程师
    }
  },
  methods: {
    //外部调用，初始化，可全局搜 addParticipation.init 看看在哪里被使用
    init() {
      this.engineerIds = this.orderDetail.engineerList.map(v => v.id)
      this.selectEngineers = this.orderDetail.engineerList
      this.getEngineerList()
    },
    //获取工程师列表
    async getEngineerList() {
      const data = await ApiOrder.orderEngineers({ orderNo: this.orderNo })
      const allEngineers = data.result || []
      allEngineers.forEach(v => {
        v.id = v.userId
        v.key = v.userId
        v.label = v.name
        const _arr = this.selectEngineers.find(item => item.id == v.id)
        if (_arr) v.confirm = _arr.confirm
      })
      this.allEngineers = allEngineers
    },
    engineersChange(ids) {
      this.engineerIds = ids
      this.selectEngineers = this.allEngineers.filter(v => ids.includes(v.id))
      this.$emit('engineersChange', ids)
    },
    confirmObj(confirm) {
      const confirmObj = { text: '', color: '' }
      if (this.status == 'READY_APPROVE') return false
      if (typeof confirm !== 'boolean') return false
      confirmObj.text = confirm ? '认可' : '不认可'
      confirmObj.color = confirm ? '#007bff' : '#f4a126'
      return confirmObj
    }
  },
}
</script>
<style lang='scss' scoped>
.addParticipation {
  .repairContainer-titleBox {
    padding: 20px 0;
    margin: 0 20px;
    padding-left: 7px;
    // border-bottom: 1px solid #E6EAEF;

    .repairContainer-title {
      width: 72px;
      height: 25px;
      font-weight: 600;
      font-size: 18px;
      color: rgba(0, 0, 0, 0.9);
      line-height: 25px;
      text-align: left;
      font-style: normal;
      position: relative;

      &::after {
        position: absolute;
        top: 5px;
        left: -10px;
        content: '';
        width: 4px;
        height: 16px;
        background-color: #317DFF;
      }
    }
  }

  .performance {
    .performance-item {
      width: 480px;
      background-color: #F9FAFE;
      border-radius: 4px;
      padding: 16px 10px;
      line-height: 20px;
      margin: 10px 10px 10px 120px;
      font-size: 25px;
      position: relative;

      .performance-title {
        font-size: 16px;
        font-weight: 400;
        color: #333333;
      }

      .performance-confirm {
        font-size: 12px;
        padding: 0 10px;
        color: #fff;
        border-radius: 4px;
      }

      .performance-score {
        font-size: 12px;
        color: #b0b0b0;
        margin: 0 5px;
      }
    }

  }
}
</style>