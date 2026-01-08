<!-- components/ProgressBars.vue -->
<template>
  <div class="progress-bars">
    <div class="title">
      <div>{{ title }} <span>（单位：个）</span></div>
      <div class="labels">
        总单数 <span class="labels-num"> {{ total }}</span>
      </div>
    </div>
    <div class="progress-bar-container">
      <div
        :class="{
          progressBar: true,
          completed: true,
          borderRadiusAll: inProgressWidth + cancelledWidth === 0
        }"
        :style="{ width: completedWidth + '%' }"
      ></div>
      <div
        :class="{
          progressBar: true,
          inProgress: true,
          borderRadiusAll: completedWidth + cancelledWidth === 0,
          borderRadiusLeft: completedWidth === 0,
          borderRadiusRight: cancelledWidth === 0
        }"
        :style="{ width: inProgressWidth + '%' }"
      ></div>
      <div
        :class="{
          progressBar: true,
          cancelled: true,
          borderRadiusAll: completedWidth + inProgressWidth === 0
        }"
        :style="{ width: cancelledWidth + '%' }"
      ></div>
    </div>
    <div class="labels">
      <span
        >已完成 <span class="labels-num"> {{ completed }}</span>
      </span>
      <span
        >未完成 <span class="labels-num">{{ inProgress }}</span></span
      >
      <span
        >已终止 <span class="labels-num">{{ cancelled }}</span></span
      >
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      // 默认标题
      type: String,
      default: '全部'
    },
    completed: Number,
    inProgress: Number,
    cancelled: Number
  },
  computed: {
    total() {
      return this.completed + this.inProgress + this.cancelled
    },
    completedWidth() {
      if (!this.total) return 33.33
      return (this.completed / this.total) * 100
    },
    inProgressWidth() {
      if (!this.total) return 33.33
      return (this.inProgress / this.total) * 100
    },
    cancelledWidth() {
      if (!this.total) return 33.33
      return (this.cancelled / this.total) * 100
    }
  }
}
</script>

<style scoped>
.title {
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 14px;
  color: #222222;
  line-height: 20px;
  text-align: left;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}
.title .span {
  font-weight: 400;
  font-size: 14px;
  color: #222222;
  line-height: 20px;
  text-align: left;
  font-style: normal;
}
.progress-bars {
  min-width: 402px;
  width: 100%;
  height: 90px;
  background: #ffffff;
  border-radius: 4px;
  padding: 8px 12px;
  margin-bottom: 10px;
  box-sizing: border-box;
}
.progress-bar-container {
  display: flex;
  height: 20px;
  height: 8px;
  width: 100%;
}
.progressBar {
  height: 100%;
}
.completed {
  background-color: #4fc3f7;
  border-radius: 10px 0 0 10px;
}
.inProgress {
  background-color: #ffb74d;
}
.cancelled {
  background-color: #ef5350;
  border-radius: 0 10px 10px 0;
}
.labels {
  display: flex;
  justify-content: space-between;
  margin-top: 5px;
  font-weight: 400;
  font-size: 14px;
  color: #999999;
}
.labels-num {
  font-weight: 400;
  font-size: 14px;
  color: #222222;
}
.borderRadiusLeft {
  border-radius: 10px 0 0 10px !important;
}
.borderRadiusRight {
  border-radius: 0 10px 10px 0 !important;
}
.borderRadiusAll {
  border-radius: 10px !important;
}
</style>
