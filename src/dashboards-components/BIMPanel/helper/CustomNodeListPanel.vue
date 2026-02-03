<!-- 自定义节点面板 -->
<template>
    <a-tabs
        class="h-100% tab-list"
        v-model:activeKey="activeTab"
        tab-position="left"
        animated
        type="card"
    >
        <a-tab-pane v-for="tabItem in TAB_LIST" :key="tabItem.key">
            <template #tab>
                <div class="tab-title">
                    <i class="iconfont tab-icon" :class="tabItem.icon"></i>
                    <div>
                        {{ tabItem.title }}
                    </div>
                </div>
            </template>

            <template v-if="tabItem.key === 'model'">
                <a-collapse class="cus-node-collapse" v-model:activeKey="activeCateKey" ghost>
                    <a-collapse-panel
                        v-for="item in CUSTOM_NODE_TYPE"
                        :key="item.category"
                        :header="item.label"
                    >
                        <div
                            class="cus-device-node"
                            :class="{
                                'selected-cus-node':
                                    curSelectCusNode && curSelectCusNode.id === cus_node.id
                            }"
                            v-for="(cus_node, index) in item.list"
                            :key="index"
                            @click="selectCusNodeHandle(cus_node)"
                        >
                            <img :src="cus_node.imgUrl" />
                        </div>
                        <template v-if="item.list.length < 4">
                            <div
                                class="cus-device-node-empty"
                                v-for="(_emptyItem, index2) in 4 - item.list.length"
                                :key="index2 + item.list.length - 1"
                            ></div>
                        </template>
                    </a-collapse-panel>
                </a-collapse>
            </template>
        </a-tab-pane>
    </a-tabs>
</template>
<script lang="ts" setup>
import { generate } from 'short-uuid'
import label1Url from '../assets/label1.svg'
// import label2Url from '../assets/label2.svg'
const TAB_LIST = [
    {
        key: 'model',
        title: 'model',
        icon: 'icon-moxingguanli-02'
    },
    {
        key: 'panel',
        title: 'panel',
        icon: 'icon-a-bianzu2'
    }
]

const activeTab = ref('model')
// 自定义节点分类
const CUSTOM_NODE_TYPE = [
    {
        label: 'label',
        category: 'label',
        list: [
            {
                id: generate(),
                type: 'text_box_1',
                imgUrl: label1Url,
                category: 'label',
                url: ''
            }
            // {
            //     id: generate(),
            //     type: 'text_box_2',
            //     imgUrl: label2Url,
            //     category: 'label',
            //     url: ''
            // }
        ]
    },
    {
        label: 'GUI',
        category: 'GUI',
        list: [
            {
                id: generate(),
                type: 'gui_label_1',
                imgUrl: label1Url,
                category: 'GUI',
                url: ''
            }
        ]
    },
    {
        label: 'device',
        category: 'device',
        list: [
            {
                id: generate(),
                type: 'extera_model',
                category: 'device',
                imgUrl: 'https://cbosv3.oss-cn-hongkong.aliyuncs.com/saas-sandbox/bim/custom-model/1F01demo/MianBan01.png',
                url: 'https://cbosv3.oss-cn-hongkong.aliyuncs.com/saas-sandbox/bim/custom-model/1F01demo/1F01demo.babylon'
            }
        ]
    }
]

const emit = defineEmits<{
    (e: 'selectCusModel', info: any): void
}>()
/**
 * 展开的面板
 */
const activeCateKey = ref(CUSTOM_NODE_TYPE.map(item => item.category))

// 当前选中的自定义节点
const curSelectCusNode = ref()

/**
 *
 * 选中当前自定义节点
 * @param cus_node
 */
function selectCusNodeHandle(cus_node) {
    curSelectCusNode.value = cus_node
    emit('selectCusModel', cus_node)
}
</script>
<style lang="scss" scoped>
.tab-icon {
    &.iconfont {
        font-size: 20px;
    }
}

.cus-device-node-empty {
    width: 65px;
    height: 56px;
    background: rgba(231, 231, 231, 0.57);
    border-radius: 6px;
}

.cus-device-node {
    width: 65px;
    height: 56px;
    background: #ffffff;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    img {
        width: 44px;
        height: auto;
    }
    &.selected-cus-node {
        outline-style: solid;
        outline-color: #4166ff;
    }
}
</style>
<style lang="scss">
.tab-list {
    .ant-tabs-nav {
        background: transparent;
        border-radius: 0px 0px 0px 14px;
        border: none;

        .ant-tabs-nav-list {
            width: 70px;
            &::after {
                background: rgba(119, 119, 119, 0.4);
                backdrop-filter: blur(20px);
                content: '';
                width: 100%;
                height: 0;
                flex: 1;
                overflow: hidden;
                pointer-events: none;
            }
        }
    }
    &.ant-tabs-card.ant-tabs-left > .ant-tabs-nav .ant-tabs-tab {
        border-radius: 0px;
    }
    &.ant-tabs-card > .ant-tabs-nav .ant-tabs-tab {
        border: none;
        transition: none;
        background: rgba(119, 119, 119, 0.4);
        backdrop-filter: blur(20px);
    }
    &.ant-tabs-left > .ant-tabs-content-holder {
        border-left: none;
        & > .ant-tabs-content > .ant-tabs-tabpane {
            padding-left: 0px;
        }
    }
    &.ant-tabs-card > .ant-tabs-nav .ant-tabs-tab-active {
        background: transparent;
        backdrop-filter: none;
        border: none;
        .tab-title {
            color: #4166ff;
        }
    }

    .cus-node-collapse {
        .ant-collapse-content-box {
            display: flex;
            gap: 12px;
            width: 100%;
            overflow: auto;
        }
    }
}
</style>
