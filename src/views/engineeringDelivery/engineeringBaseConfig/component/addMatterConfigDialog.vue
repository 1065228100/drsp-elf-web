<template>
  <div>
    <el-dialog :close-on-click-modal="false" title="工程阶段及事项" :visible.sync="show" width="880px"
      :before-close="() => beforeClose()" custom-class="contentSettingDialog content" append-to-body>
      <div class="collapse" v-loading="loading">
        <div class="collapse-item" @click="item.outboundShow = !item.outboundShow" v-for="item in typeStageList"
          :key="item.stageId">
          <div class="item-action fc">
            <i class="el-icon-caret-right" :class="{ 'el-icon-show': item.outboundShow }"></i>
            <div class="fbc" style="width: 100%;">
              <p class="item-action-title">{{ item.stageName }}</p>
              <div>
                <el-button size="small" type="primary" :disabled="loading"
                  @click.stop="addMatters(item)">添加事项</el-button>
                <el-button :disabled="!item.deleteTaskTypes.length" size="small"
                  @click.stop="deleteMatters(item)">删除</el-button>
              </div>
            </div>
          </div>
          <div @click.stop class="item-content" :class="{ 'item-content-show': item.outboundShow }">
            <elf-table selection @selection-change="onSelectionChange($event, item)" :selectable="selectable" is-sort
              :column-rules="tableRule" bold-head :data="item.taskTypeList" align="left">
              <template slot="operation" slot-scope="scope">
                <el-button type="text" @click.stop="deleteOneMatters(item, scope.row)">删除</el-button>
              </template>
            </elf-table>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="beforeClose()">取消</el-button>
        <el-button size="small" type="primary" :loading="loading" @click="submit()">确定</el-button>
      </span>
    </el-dialog>

    <!-- 添加事项弹窗 -->
    <el-dialog :close-on-click-modal="false" title="添加事项" :visible.sync="mattersShow" width="580px"
      :before-close="() => mattersClose()" custom-class="contentSettingDialog content" append-to-body>
      <el-input placeholder="请输入事项名称" suffix-icon="el-icon-search" v-model="filterText" clearable>
      </el-input>
      <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox>
      <el-checkbox-group v-model="checkedIds" @change="handleCheckedCitiesChange">
        <el-checkbox v-for="item in filterList" :label="item.taskTypeId" :key="item.taskTypeId">
          {{ item.taskTypeName }}
        </el-checkbox>
      </el-checkbox-group>
      <span slot="footer" class="dialog-footer fbc">
        <p style="color: #ccc;">已选择：{{ checkedIds.length }}个</p>
        <div>
          <el-button size="small" @click="mattersClose()">取消</el-button>
          <el-button size="small" type="primary" :loading="loading" @click="mattersSubmit()">确定</el-button>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { FormInput } from "@/components/form"
import ApiBaseConfig from '@/apis/engineeringDelivery/engineeringBaseConfig'
import ElfTable from '@/components/elfTable/index'
export default {
  name: 'AddTemDialog',
  components: { FormInput, ElfTable },
  data() {
    return {
      show: false,
      mattersShow: false,
      loading: false,
      tableRule: [
        { label: '工程事项', prop: 'taskTypeName', width: 200 },
        { label: '描述', prop: 'memo', width: 280 },
        { label: '操作', prop: 'operation', width: 80, slot: true }
      ],
      currentItem: {},//当前init进场的item信息
      currentRow: {},//当前选择的信息行
      typeStageList: [],//工程阶段事项列表
      matterTypeList: [],//工程事项列表
      checkAll: false,
      checkedIds: [],
      isIndeterminate: false,
      filterText: ''
    }
  },
  created() {
    this.getMatterTypeList()
  },
  watch: {
    filterText() {
      this.checkAll = this.checkedIds.length === this.matterTypeList.length
      this.isIndeterminate = (this.checkedIds.length > 0) && (this.checkedIds.length < this.matterTypeList.length)
    }
  },
  computed: {
    filterList() {
      if (!this.filterText) return this.matterTypeList
      return this.matterTypeList.filter(v => v.taskTypeName.indexOf(this.filterText) > -1)
    }
  },
  methods: {
    selectable(row, index) {
      return true
    },
    /// ************** 1.进场请求  **************
    //1.1进场请求 - 外部调用初始化弹窗
    async init(item) {
      this.show = true
      this.currentItem = item
      this.getTypeStageList()
    },
    //1.1进场请求 - 获取列表
    async getTypeStageList() {
      this.loading = true
      const { result } = await ApiBaseConfig.getTypeStageList({ typeId: this.currentItem.typeId })
      const typeStageList = result || []
      typeStageList.forEach(v => {
        v.outboundShow = true
        v.deleteTaskTypes = []
      })
      this.typeStageList = typeStageList
      this.loading = false
    },
    //1.2进场请求 - 获取工程事项长列表
    async getMatterTypeList() {
      const { result } = await ApiBaseConfig.getMatterTypeList()
      this.matterTypeList = result || []
    },

    /// ************** 2.按钮相关  **************
    //2.1按钮相关 - 打开添加事项弹窗
    addMatters(row) {
      this.currentRow = row
      this.mattersShow = true
      const checkedIds = row.taskTypeList.map(v => v.taskTypeId)
      this.checkAll = checkedIds.length === this.matterTypeList.length
      this.isIndeterminate = (checkedIds.length > 0) && (checkedIds.length < this.matterTypeList.length)
      this.checkedIds = checkedIds
    },
    //2.2按钮相关 - 删除当前多选选中的事项
    deleteMatters(item) {
      this.typeStageList.forEach(v => {
        if (v.stageId === item.stageId) {
          const ids = v.deleteTaskTypes.map(v => v.taskTypeId)
          v.taskTypeList = v.taskTypeList.filter(v => !ids.includes(v.taskTypeId))
          v.deleteTaskTypes = []
        }
      })
    },
    //2.2按钮相关 - 删除单个事项
    deleteOneMatters(item, row) {
      this.typeStageList.forEach(v => {
        if (v.stageId === item.stageId) {
          v.taskTypeList = v.taskTypeList.filter(v => v.taskTypeId !== row.taskTypeId)
        }
      })
    },

    /// ************** 3.事项弹窗  **************
    //3.1事项弹窗 - 全选按钮点击事件，只对filterList做出过滤
    handleCheckAllChange(check) {
      const checkedIds = this.filterList.map(v => v.taskTypeId)
      if (check) {
        const uniqueArray = [...new Set([...this.checkedIds, ...checkedIds])];
        this.checkedIds = uniqueArray
      } else {
        this.checkedIds = this.checkedIds.filter(v => !checkedIds.includes(v))
      }
      this.isIndeterminate = false
    },
    //3.2事项弹窗 - 多选款点击事件
    handleCheckedCitiesChange(value) {
      let checkedCount = value.length
      this.checkAll = checkedCount === this.matterTypeList.length
      this.isIndeterminate = (checkedCount > 0) && (checkedCount < this.matterTypeList.length)
    },
    //3.3事项弹窗 - 表单选择，在阶段事项列表中 给当前选中的行增加待删除列表
    onSelectionChange(e, item) {
      this.typeStageList.forEach(v => {
        if (v.stageId === item.stageId) {
          v.deleteTaskTypes = e || []
        }
      })
    },
    //3.4事项弹窗 - 事项弹窗确定事件
    async mattersSubmit() {
      const newList = this.matterTypeList.filter(v => this.checkedIds.includes(v.taskTypeId))
      this.typeStageList.forEach(v => {
        if (v.stageId === this.currentRow.stageId) {
          v.taskTypeList = newList
          v.outboundShow = true
        }
      })
      this.mattersClose()
    },
    //3.5事项弹窗 - 事项弹窗取消事件
    mattersClose() {
      this.filterText = ''
      this.mattersShow = false
      this.checkedIds = []
    },

    /// ************** 4.弹窗确定及取消  **************
    //4.1弹窗确认及取消 - 确定事件
    async submit() {
      try {
        this.loading = true
        const params = {
          stageList: [],
          typeId: this.currentItem.typeId
        }
        this.typeStageList.forEach(v => {
          const arr = {
            stageId: v.stageId,
            taskTypeIds: v.taskTypeList.map(item => item.taskTypeId),
          }
          params.stageList.push(arr)
        })
        await ApiBaseConfig.stageTaskTypeCreate(params)
        this.$message.success('添加工程事项成功！')
        this.$emit('success')
        this.beforeClose()
      } catch (err) {
        console.log(err);
        err.errMsg && this.$message.error(err.errMsg)
        this.loading = false
      }
    },
    //4.2弹窗确认及取消 - 取消事件
    beforeClose() {
      this.filterText = ''
      this.mattersShow = false
      this.loading = false
      this.show = false
      this.mattersClose()
    }
  },
}
</script>
<style lang='scss' scoped>
.collapse {
  padding: 0 20px;

  .collapse-item {
    margin-bottom: 20px;
    cursor: pointer;
    width: 100%;
    background: linear-gradient(180deg, #F7F9FC 0%, rgba(247, 249, 252, 0) 100%);
    border-radius: 8px;
    border: 1px solid #DFE3EA;
    box-sizing: border-box;
    padding: 0 16px;
    transition: all .3s ease-in-out;

    &:nth-last-child(1) {
      margin-bottom: 0;
    }

    .item-action {
      height: 54px;

      .el-icon-caret-right {
        font-size: 16px;
        color: #9EA4AB;
        transition: all .3s ease-in-out;
      }

      .el-icon-show {
        transform: rotate(90deg);
      }

      .item-action-title {
        font-weight: 600;
        font-size: 16px;
        color: #000000;
        padding-left: 10px;
        user-select: none;
      }
    }

    .item-content {
      height: 0;
      overflow: hidden;
    }

    .item-content-show {
      height: auto;
      margin-bottom: 12px;
      border: 1px solid #DFE3EA;
      border-bottom: none;
      border-radius: 5px;
    }
  }
}

/deep/ {
  .el-checkbox {
    display: block;
    padding: 15px 0;
    border-bottom: 1px solid #eeeeee;
    margin: 0;

    &:nth-last-child(1) {
      border-bottom: 1px solid transparent;

    }
  }
}
</style>