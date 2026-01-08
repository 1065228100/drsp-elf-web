<template>
  <div class="progress-tag-wrapper-component">
    <progress-total-tag
      :componentStyle="completeFlag==''?style1:style2"
      progress-total-label="全部"
      :progress-total-count="progressTotalData.customerNum || 0"
      @click.native="changeCompleteFlag('')"
      style="cursor: pointer"
    />
    <template v-for="(item) in InspectChildStatus">
      <progress-total-tag
        :key="item.key"
        :componentStyle="item.key==completeFlag?style1:style2"
        :progress-total-label="item.label"
        @click.native="changeCompleteFlag(item.key)"
      :progress-total-count="getNum(item.key,progressTotalData)"
        style="cursor: pointer"
      />
    </template>
  </div>
</template>
<script>
import ProgressTotalTag from './progressTotalTag'
import { InspectChildStatus } from '../../../config/enums'
export default {
  name: 'progressTotalTagLine',
  components: {
    ProgressTotalTag
  },
  props: {
    progressTotalData: Object
  },
  data() {
    return {
      style1: { background: '#317DFF', color: '#fff', border: 'solid 1px #317DFF' },
      style2: { background: '#fff', color: '#317DFF', border: 'solid 1px #317DFF' },
      completeFlag: '',
      InspectChildStatus
    }
  },
  methods: {
    changeCompleteFlag(completeFlag) {
      if (this.completeFlag == completeFlag) {
        return
      }
      this.completeFlag = completeFlag
      this.$emit('changeCompleteFlag', completeFlag)
    },
    getNum(key,progressTotalData) {
      if (!progressTotalData || !progressTotalData.statusStat) {
        return 0
      }
      let data = progressTotalData.statusStat.find(x=>{
        return x.status == key
      })
      return data?data.num:0
    }
  }
}
</script>

<style lang="scss" scoped>
.progress-tag-wrapper-component {
  overflow: hidden;

  .progress-total-tag-component {
    margin-right: 12px;
    float: left;
  }
}
</style>
