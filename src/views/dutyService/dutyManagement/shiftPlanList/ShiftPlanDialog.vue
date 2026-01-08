<!-- 创建/编辑排班方案弹窗 -->
<template>
  <el-dialog
    custom-class="contentSettingDialog"
    :title="isEdit ? '修改排班方案' : '创建排班方案'"
    :visible.sync="dialogVisible"
    width="800px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="handleClose"
  >
    <el-form ref="form" :model="form" :rules="rules" label-width="140px" v-loading="loading">
      <!-- 值守中心 -->
      <el-form-item label="值守中心：" prop="centerId">
        <el-select v-model="form.centerId" placeholder="请选择值守中心" clearable filterable style="width: 100%">
          <el-option v-for="item in dutyCenterList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>

      <!-- 班次方案名 -->
      <el-form-item label="班次方案名：" prop="schemeName">
        <el-input
          v-model="form.schemeName"
          placeholder="请输入排班班次方案名称"
          clearable
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <!-- 备注信息 -->
      <el-form-item label="备注信息：">
        <el-input
          v-model="form.memo"
          type="textarea"
          :rows="3"
          placeholder="请输入备注信息"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <!-- 班次信息 -->
      <el-divider content-position="left">
        <span class="section-title">班次信息</span>
      </el-divider>

      <!-- 班次信息说明 -->
      <div class="shift-info-tip">
        <i class="el-icon-info"></i>
        <div class="tip-content">
          <div class="tip-item">• 每个班次信息包含具体时间段的设置</div>
          <div class="tip-item">• 起始时间应在当天内</div>
          <div class="tip-item">• 结束时间可设置在次日</div>
          <div class="tip-item">• 结束时间晚于起始时间</div>
        </div>
      </div>

      <!-- 班次列表 -->
      <div class="batch-list">
        <div v-for="(batch, index) in form.batches" :key="index" class="batch-item">
          <div class="batch-header">
            <span class="batch-number">班次{{ index + 1 }}</span>
            <el-button
              type="danger"
              size="small"
              icon="el-icon-delete"
              @click="removeBatch(index)"
              :disabled="form.batches.length === 1"
              class="batch-delete-btn"
            >
              删除
            </el-button>
          </div>

          <div class="batch-content">
            <el-form-item
              :prop="`batches.${index}.batchName`"
              :rules="batchNameRules"
              label="班次名称："
              class="batch-form-item"
            >
              <el-input
                v-model="batch.batchName"
                placeholder="请输入班次名称"
                clearable
                maxlength="20"
                class="batch-name-input"
              />
            </el-form-item>

            <el-form-item label="时间范围：" class="time-range-form-item">
              <div class="time-range">
                <el-form-item
                  :prop="`batches.${index}.startTime`"
                  :rules="startTimeRules"
                  label-width="0"
                  class="time-form-item"
                >
                  <el-time-picker
                    v-model="batch.startTime"
                    format="HH:mm"
                    value-format="HH:mm"
                    placeholder="开始时间"
                    class="time-picker"
                  />
                </el-form-item>

                <div class="time-separator">
                  <span class="separator-line"></span>
                  <el-select
                    v-model="batch.crossDay"
                    @change="handleCrossDayChange(index, batch.crossDay)"
                    class="cross-day-select"
                  >
                    <el-option label="当日" :value="0" />
                    <el-option label="次日" :value="1" />
                  </el-select>
                  <span class="separator-line"></span>
                </div>

                <el-form-item
                  :prop="`batches.${index}.endTime`"
                  :rules="endTimeRules(index)"
                  label-width="0"
                  class="time-form-item"
                >
                  <el-time-picker
                    v-model="batch.endTime"
                    format="HH:mm"
                    value-format="HH:mm"
                    placeholder="结束时间"
                    class="time-picker"
                  />
                </el-form-item>
              </div>
            </el-form-item>
          </div>
        </div>
      </div>

      <!-- 添加班次按钮 -->
      <div class="add-batch-wrapper">
        <el-button type="primary" icon="el-icon-plus" @click="addBatch" size="small" class="add-batch-btn">
          添加班次
        </el-button>
      </div>
    </el-form>

    <div slot="footer" class="dialog-footer" style="text-align: right">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submitForm" :loading="loading">保存</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { dutySchemeCreate, dutySchemeModify, dutySchemeDetail } from '@/apis/settlementCenter'

export default {
  name: 'ShiftPlanDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dialogData: {
      type: Object,
      default: () => ({})
    },
    dutyCenterList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    // 验证班次名称
    const validateBatchName = (rule, value, callback) => {
      if (!value || value.trim() === '') {
        callback(new Error('请输入班次名称'))
      } else {
        callback()
      }
    }

    // 验证开始时间
    const validateStartTime = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请选择开始时间'))
      } else {
        callback()
      }
    }

    return {
      loading: false,
      form: {
        centerId: '',
        schemeName: '',
        memo: '',
        batches: [
          {
            batchName: '',
            startTime: '',
            endTime: '',
            crossDay: 0 // 0-当日; 1-次日
          }
        ]
      },
      rules: {
        centerId: [{ required: true, message: '请选择值守中心', trigger: 'change' }],
        schemeName: [{ required: true, message: '请输入排班班次方案名称', trigger: 'blur' }]
      },
      batchNameRules: [{ validator: validateBatchName, trigger: 'blur' }],
      startTimeRules: [{ validator: validateStartTime, trigger: 'change' }]
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    },
    isEdit() {
      return this.dialogData && this.dialogData.schemeId
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.resetForm()
        if (this.isEdit) {
          // 直接使用列表数据填充表单
          this.fillFormFromDialogData()
        }
      }
    }
  },
  methods: {
    // 验证结束时间
    endTimeRules(index) {
      return [
        {
          validator: (rule, value, callback) => {
            if (!value) {
              callback(new Error('请选择结束时间'))
              return
            }
            const batch = this.form.batches[index]
            if (!batch.startTime) {
              callback()
              return
            }

            // 如果是当日，结束时间必须大于开始时间
            if (batch.crossDay === 0) {
              const start = this.timeToMinutes(batch.startTime)
              const end = this.timeToMinutes(value)
              if (end <= start) {
                callback(new Error('结束时间必须晚于开始时间'))
                return
              }
            }
            callback()
          },
          trigger: 'change'
        }
      ]
    },

    // 时间转换为分钟数（用于比较）
    timeToMinutes(time) {
      if (!time) return 0
      const [hour, minute] = time.split(':').map(Number)
      return hour * 60 + minute
    },

    // 添加班次
    addBatch() {
      this.form.batches.push({
        batchName: '',
        startTime: '',
        endTime: '',
        crossDay: 0
      })
    },

    // 删除班次
    removeBatch(index) {
      if (this.form.batches.length > 1) {
        this.form.batches.splice(index, 1)
      }
    },

    // 切换跨日选项
    handleCrossDayChange(index, crossDay) {
      this.$set(this.form.batches[index], 'crossDay', crossDay)
      // 重新验证结束时间
      this.$nextTick(() => {
        this.$refs.form.validateField(`batches.${index}.endTime`)
      })
    },

    // 从列表数据填充表单
    fillFormFromDialogData() {
      const data = this.dialogData || {}

      // 根据centerName查找centerId
      let centerId = data.centerId || ''
      if (!centerId && data.centerName) {
        const center = this.dutyCenterList.find((item) => item.name === data.centerName)
        if (center) {
          centerId = center.id
        }
      }

      this.form = {
        centerId: centerId,
        schemeName: data.schemeName || '',
        memo: data.memo || '',
        batches:
          data.batches && data.batches.length > 0
            ? data.batches.map((batch) => ({
                batchName: batch.batchName || '',
                startTime: batch.startTime || '',
                endTime: batch.endTime || '',
                crossDay: batch.crossDay !== undefined ? batch.crossDay : 0
              }))
            : [
                {
                  batchName: '',
                  startTime: '',
                  endTime: '',
                  crossDay: 0
                }
              ]
      }
    },

    // 获取详情（保留作为备用方法）
    async getDetail() {
      try {
        this.loading = true
        const res = await dutySchemeDetail(this.dialogData.schemeId)
        if (res) {
          this.form = {
            centerId: res.centerId || '',
            schemeName: res.schemeName || '',
            memo: res.memo || '',
            batches:
              res.batches && res.batches.length > 0
                ? res.batches.map((batch) => ({
                    batchName: batch.batchName || '',
                    startTime: batch.startTime || '',
                    endTime: batch.endTime || '',
                    crossDay: batch.crossDay !== undefined ? batch.crossDay : 0
                  }))
                : [
                    {
                      batchName: '',
                      startTime: '',
                      endTime: '',
                      crossDay: 0
                    }
                  ]
          }
        }
      } catch (error) {
        error.errMsg && this.$message.error(error.errMsg)
      } finally {
        this.loading = false
      }
    },

    // 提交表单
    submitForm() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          // 验证班次信息
          let hasError = false
          for (let i = 0; i < this.form.batches.length; i++) {
            const batch = this.form.batches[i]
            if (!batch.batchName || batch.batchName.trim() === '') {
              this.$message.error(`请填写第${i + 1}个班次的班次名称`)
              hasError = true
              break
            }
            if (!batch.startTime) {
              this.$message.error(`请选择第${i + 1}个班次的开始时间`)
              hasError = true
              break
            }
            if (!batch.endTime) {
              this.$message.error(`请选择第${i + 1}个班次的结束时间`)
              hasError = true
              break
            }

            // 验证时间逻辑
            if (batch.crossDay === 0) {
              const start = this.timeToMinutes(batch.startTime)
              const end = this.timeToMinutes(batch.endTime)
              if (end <= start) {
                this.$message.error(`第${i + 1}个班次的结束时间必须晚于开始时间`)
                hasError = true
                break
              }
            }
          }

          if (hasError) {
            return
          }

          try {
            this.loading = true
            const submitData = {
              centerId: this.form.centerId,
              schemeName: this.form.schemeName,
              memo: this.form.memo || '',
              batches: this.form.batches.map((batch) => ({
                batchName: batch.batchName,
                startTime: batch.startTime,
                endTime: batch.endTime,
                crossDay: batch.crossDay
              }))
            }

            if (this.isEdit) {
              submitData.schemeId = this.dialogData.schemeId
              await dutySchemeModify(submitData)
              this.$message.success('修改排班方案成功！')
            } else {
              await dutySchemeCreate(submitData)
              this.$message.success('创建排班方案成功！')
            }

            this.handleClose()
            this.$emit('success')
          } catch (error) {
            error.errMsg && this.$message.error(error.errMsg)
          } finally {
            this.loading = false
          }
        }
      })
    },

    // 关闭弹窗
    handleClose() {
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.resetFields()
        }
      })
      this.resetForm()
      this.$emit('update:visible', false)
    },

    // 重置表单
    resetForm() {
      this.form = {
        centerId: '',
        schemeName: '',
        memo: '',
        batches: [
          {
            batchName: '',
            startTime: '',
            endTime: '',
            crossDay: 0
          }
        ]
      }
    }
  }
}
</script>

<style scoped lang="scss">
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

// 班次信息说明
.shift-info-tip {
  display: flex;
  align-items: flex-start;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  padding: 14px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
  border-left: 4px solid #409eff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

  .el-icon-info {
    color: #409eff;
    font-size: 16px;
    margin-right: 10px;
    margin-top: 2px;
    flex-shrink: 0;
  }

  .tip-content {
    flex: 1;
    color: #606266;
    font-size: 13px;
    line-height: 1.8;

    .tip-item {
      margin-bottom: 4px;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

// 班次列表容器
.batch-list {
  margin-bottom: 16px;
}

// 班次项
.batch-item {
  margin-bottom: 16px;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  overflow: hidden;

  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
    border-color: #c0c4cc;
  }

  &:last-of-type {
    margin-bottom: 0;
  }
}

// 班次头部
.batch-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #f1f3f5 100%);
  border-bottom: 1px solid #e4e7ed;

  .batch-number {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    display: flex;
    align-items: center;

    &::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 16px;
      background: #409eff;
      border-radius: 2px;
      margin-right: 8px;
    }
  }

  .batch-delete-btn {
    padding: 6px 12px;
  }
}

// 班次内容
.batch-content {
  padding: 20px 16px;
}

// 表单项
.batch-form-item {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }

  ::v-deep .el-form-item__label {
    font-weight: 500;
    color: #606266;
    padding-bottom: 8px;
  }

  ::v-deep .el-form-item__content {
    .batch-name-input {
      width: 100%;
      max-width: 300px;
    }
  }
}

// 时间范围表单项
.time-range-form-item {
  margin-bottom: 0;

  ::v-deep .el-form-item__label {
    font-weight: 500;
    color: #606266;
    padding-bottom: 8px;
  }
}

// 时间范围
.time-range {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;

  .time-form-item {
    flex: 0 0 auto;
    margin-bottom: 0;

    ::v-deep .el-form-item {
      margin-bottom: 0;
    }

    ::v-deep .el-form-item__content {
      .time-picker {
        width: 150px;
      }
    }
  }

  .time-separator {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;

    .separator-line {
      width: 16px;
      height: 2px;
      background: linear-gradient(90deg, #dcdfe6 0%, #e4e7ed 100%);
      border-radius: 1px;
    }

    .cross-day-select {
      width: 85px;

      ::v-deep .el-input__inner {
        padding: 0 30px 0 12px;
        font-size: 13px;
        border-color: #dcdfe6;
        transition: all 0.3s ease;

        &:hover {
          border-color: #409eff;
        }
      }
    }
  }
}

// 添加班次按钮
.add-batch-wrapper {
  display: flex;
  justify-content: center;
  padding: 12px 0;
  border-top: 1px dashed #e4e7ed;
  margin-top: 8px;

  .add-batch-btn {
    padding: 10px 24px;
    font-size: 13px;
    border-radius: 6px;
    box-shadow: 0 2px 4px rgba(64, 158, 255, 0.2);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
      transform: translateY(-1px);
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .time-range {
    flex-wrap: wrap;

    .time-form-item {
      flex: 1 1 auto;
      min-width: 140px;
    }

    .time-separator {
      width: 100%;
      justify-content: center;
      padding: 8px 0;
      order: 2;
    }
  }
}
</style>
