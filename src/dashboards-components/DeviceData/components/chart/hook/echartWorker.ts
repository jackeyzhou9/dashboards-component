import { groupData } from '@plugin/lib/common'
onmessage = function (e) {
    const list = JSON.parse(e.data?.list)
    const obj = groupData(list, JSON.parse(e.data.dataSourceConfig ?? '{}'))

    postMessage(obj)
}
