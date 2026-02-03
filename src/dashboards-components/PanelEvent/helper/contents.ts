import { v4 as uuidv4 } from 'uuid'
import { PanelClickEventTypeEnum } from './types'
import { ExternalDataQueryListType } from '@/types'
type DataSoureType =
    | 'carbonEmission'
    | 'structuredDataSource'
    | 'externalData'
    | 'unstructuredDataSource'
// 获取默认事件列表项
export const getEventDefaultItem = () => {
    return {
        id: uuidv4(),
        type: PanelClickEventTypeEnum.PanelShowHide,
        showPanelList: [] as string[],
        hidePanelList: [] as string[],
        deviceList: [] as string[],
        instructionList: [] as string[],
        dataSoure: 'externalData' as DataSoureType,
        dataSetList: [] as ExternalDataQueryListType[]
    }
}
