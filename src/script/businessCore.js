import ApiOrder from './../apis/order'
import { Loading } from 'element-ui'
//公共订单催单
export const orderRemind = async (orderNo, that) => {
  let _loading
  try {
    await that.$esConfirm({ content: `是否催单订单:${orderNo}` })
    _loading = createLoading('催单中...')
    await ApiOrder.orderRemind({ orderNo })
    _loading && _loading.close()
    that.$message.success('成功催单')
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }
}
//公共取消接口 orderNo订单编号,memo备注
export const orderCancel = async (that, orderNo, callBack) => {
  let _loading
  try {
    const memo = await that.$esPrompt({
      content: `是否取消当前订单？`,
      title: '提示',
      inputName: '',
      rules: { value: [{ required: true, message: '取消原因不能为空', trigger: 'blur' }] },
      maxlength: 120,
      labelWidth: '0px',
      inputType: 'textarea',
      placeholder: '请输入取消原因',
      isShowCustomizeTitle: true
    })
    _loading = createLoading('取消中...')
    await ApiOrder.orderPublicCancel({ orderNo, memo })
    _loading && _loading.close()
    that.$message.success('订单取消成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }
}
//公共作废接口 orderNo订单编号,memo备注
export const orderDiscard = async (that, orderNo, callBack) => {
  let _loading
  try {
    const memo = await that.$esPrompt({
      content: `确定作废当前工单？`,
      title: '提示',
      inputName: '',
      rules: { value: [{ required: true, message: '作废原因不能为空', trigger: 'blur' }] },
      maxlength: 120,
      labelWidth: '0px',
      inputType: 'textarea',
      placeholder: '请输入作废原因',
      isShowCustomizeTitle: true
    })
    _loading = createLoading('作废中...')
    await ApiOrder.orderPublicDiscard({ orderNo, memo })
    _loading && _loading.close()
    that.$message.success('订单作废成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }
}
//公共退回接口 orderNo订单编号,memo备注
export const orderBack = async (that, orderNo, callBack) => {
  let _loading
  try {
    await that.$esConfirm({ content: `是否退回该订单？` })
    _loading = createLoading('退回中...')
    await ApiOrder.orderPublicRevoke({ orderNo })
    _loading && _loading.close()
    that.$message.success('订单退回成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    if (err.errCode === 3909) {
      that.$esConfirm({ content: `该施工单已结算/结算中，当前无法退回！`, showCancelButton: false })
    } else {
      err.errMsg && that.$message.error(err.errMsg)
    }
  }
}
//公共审核驳回接口 orderNo订单编号,memo备注
export const orderReject = async (that, orderNo, callBack) => {
  let _loading
  try {
    const memo = await that.$esPrompt({
      content: `是否退回该订单？`,
      title: '提示',
      inputName: '',
      rules: { value: [{ required: true, message: '退回原因不能为空', trigger: 'blur' }] },
      maxlength: 120,
      labelWidth: '0px',
      inputType: 'textarea',
      placeholder: '请输入退回原因',
      isShowCustomizeTitle: true
    })
    _loading = createLoading('退回中...')
    await ApiOrder.orderPublicReject({ orderNo, memo })
    _loading && _loading.close()
    that.$message.success('订单退回成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }
}

//公共关单接口 orderNo订单编号,memo备注
export const orderClose = async (that, orderNo, callBack) => {
  let _loading
  try {
    const memo = await that.$esPrompt({
      content: `确定关闭当前工单？`,
      title: '提示',
      inputName: '',
      rules: { value: [{ required: true, message: '关单原因不能为空', trigger: 'blur' }] },
      maxlength: 120,
      labelWidth: '0px',
      inputType: 'textarea',
      placeholder: '请输入关单原因',
      isShowCustomizeTitle: true
    })
    _loading = createLoading('关闭中...')
    await ApiOrder.orderPublicClose({ orderNo, memo })
    _loading && _loading.close()
    that.$message.success('订单关闭成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }

}

// 巡检单详情关单接口 公共关单接口 orderNo订单编号,memo备注
export const detailOrderClose = async (that, orderNo, callBack) => {
  let _loading
  try {
    const memo = await that.$esPrompt({
      content: `确定关闭当前工单？`,
      title: '提示',
      inputName: '',
      rules: { value: [{ required: true, message: '请输入关闭原因', trigger: 'blur' }] },
      maxlength: 120,
      labelWidth: '0px',
      inputType: 'textarea',
      placeholder: '请输入关闭原因',
      isShowCustomizeTitle: true
    })
    _loading = createLoading('关闭中...')
    await ApiOrder.orderPublicClose({ orderNo, memo })
    _loading && _loading.close()
    that.$message.success('订单关闭成功')
    callBack && callBack()
  } catch (err) {
    _loading && _loading.close()
    err.errMsg && that.$message.error(err.errMsg)
  }

}
const createLoading = (text) => Loading.service({ text: text || 'loading', background: 'rgba(0, 0, 0, 0.2)' })
