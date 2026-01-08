import ApiRoutine from '@/api/zuul/routine'
/* eslint-disable */
export default {
    computed: {
        orgId() {
            return this.$store.getters.globalOrgId
        },
    },
    data() {
        return {
            list: [],
            total: 0,
            listQuery: {
                pageNo: 1,
                pageSize: 10
            },
            tableRules: [
                { label: '网点名称', prop: 'orgName', width: 100 },
                { label: '机构类型', prop: 'orgType', width: 100, slot: true },
                { label: '原上级机构', prop: 'beforeParentOrgName', width: 100 },
                { label: '调至机构', prop: 'afterParentOrgName', width: 100 },
                { label: '创建机构', prop: 'createOrgName', width: 100 },
                { label: '操作人', prop: 'operatorName', width: 100 },
                { label: '调离时间', prop: 'transferTime', width: 140, slot: true }
            ]
        };
    },
    methods: {
        search() {
            this.queryList()
        },
        //获取分页列表
        queryList() {
            this.loading = true
            this.paramsCacheSave()
            ApiRoutine.platformOrgTransferPage({ ...this.listQuery, orgId: this.orgId })
                .then((res) => {
                    this.loading = false
                    this.list = res.result
                    this.total = res.total
                })
                .catch((err) => {
                    this.loading = false
                    err.errMsg && this.$message.error(err.errMsg)
                })
        }
    }
}
