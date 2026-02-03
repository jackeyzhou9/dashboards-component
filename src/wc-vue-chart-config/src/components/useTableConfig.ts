import { commonWarningFormat, TableTextAlignDefault } from "@/defaultDefine"
import { themes } from '@visactor/vtable'

const useTableConfig = () => {
    const formatConfig = (config, tableColumns, data) => {
        const {
            options: {
                ChartOptions: { chartValueMap }
            },
            TableOptions
        } = config
        const {
            columnHeadBgColor,
            columnHeadTextColor,
            headlineTextColor,
            headlineBgColor,
            contentTextColor,
            contentBgColor,
            textAlign,
            autoWrapText,
            showScrollbar,
            borderLineColor,
            borderLineWidth,
            adaptiveContentWidth,
            bodyFontSize
        } = TableOptions || {}
        const alertObj = {}
        tableColumns.forEach(ele => {
            if (chartValueMap[ele.prop]?.alertSetting) {
                alertObj[ele.prop] = chartValueMap[ele.prop].alertList
            }
        })
        const formatALertColor = (value, key) => {
            let alertColor: {
                color?: string
                bgColor?: string
                title?: string
            } = {}
            if (alertObj?.[key]) {
                alertColor = commonWarningFormat(alertObj[key], value)
            }

            return alertColor
        }
        const valueFormat = (val, key) => {
            let value = val
            if (alertObj?.[key]) {
                const data = formatALertColor(val, key)
                value = data?.title || value
            }
            return value
        }
        const commonStyle = (key, { contentTextColor, contentBgColor }, tableType?: string) => {
            const returnColorIndex = row => (row % 2 === 0 ? 0 : 1)
            const returnValue = ({ row, dataValue }) => {
                let value = ''
                try {
                    value = row ? data[row - 1][key] : ''
                } catch (_) {}
                return tableType === 'pivotTable' ? dataValue : value
            }
            return {
                color: args =>
                    formatALertColor(returnValue(args), key)?.color ||
                    (contentTextColor?.length
                        ? contentTextColor[returnColorIndex(args.row)]?.color
                        : 'black'),

                bgColor: args =>
                    formatALertColor(returnValue(args), key)?.bgColor ||
                    (contentBgColor?.length
                        ? contentBgColor[returnColorIndex(args.row)]?.color
                        : '#fff')
            }
        }
        // 去掉当前数据没有的字段，保证表格正常显示
        const extensionConfig = {}
        Object.keys(TableOptions?.extensionConfig || {}).forEach(ele => {
            // 去掉之前选择。但是此次查询数据没有的字段
            extensionConfig[ele] = TableOptions?.extensionConfig[ele].filter(ele =>
                tableColumns.some(someEle => someEle.prop === ele.key)
            )
        })
        // 去掉隐藏的字段
        Object.keys(extensionConfig).forEach(ele => {
            extensionConfig[ele] = extensionConfig[ele].filter(ele =>
                tableColumns.some((someEle: any) => someEle.prop === ele.key)
            )
        })
        const returnTableWidth = key =>
            (chartValueMap[key]?.tableAaption ?? true) ? 'auto' : chartValueMap[key]?.tableWidth
        const baseOption = () => {
            return {
                autoWrapText: autoWrapText ?? false,
                heightMode: 'autoHeight',
                theme: {
                    ...themes.default.DEFAULT,
                    underlayBackgroundColor: 'transparent',
                    defaultStyle: {
                        ...themes.default.DEFAULT.defaultStyle,
                        fontSize: bodyFontSize ?? themes.default.DEFAULT.defaultStyle.fontSize,
                        borderColor: '#fff',
                        bgColor: '#e9eff4',
                        color: '#000'
                    },
                    scrollStyle: {
                        ...themes.default.DEFAULT.scrollStyle,
                        visible: showScrollbar ? 'always' : 'none',
                        hoverOn: true
                    },
                    headerStyle: {
                        ...themes.default.DEFAULT.headerStyle,
                        fontSize: bodyFontSize ?? themes.default.DEFAULT.defaultStyle.fontSize,
                        textAlign: textAlign || TableTextAlignDefault
                    }
                }
            }
        }
        const getBorderConfig = () => ({
            borderColor: borderLineColor || '#fff',
            borderLineWidth: borderLineWidth ?? 1
        })
        return {
            normalTableOptions: options => {
                options.columns = tableColumns?.map(ele => ({
                    ...(adaptiveContentWidth
                        ? {}
                        : {
                              width: returnTableWidth(ele.prop)
                          }),
                    title: ele.label,
                    style: {
                        ...commonStyle(ele.prop, {
                            contentTextColor,
                            contentBgColor
                        }),
                        textAlign: textAlign || TableTextAlignDefault,
                        ...getBorderConfig()
                    },
                    fieldFormat: record => {
                        let value = record[ele.prop]
                        if (alertObj?.[ele.prop]) {
                            const data = formatALertColor(record[ele.prop], ele.prop)
                            value = data.title || value
                        }
                        return value
                    },
                    headerStyle: {
                        color: columnHeadTextColor || '',
                        bgColor: columnHeadBgColor || '',
                        ...getBorderConfig()
                    }
                }))

                // 自动换行

                return {
                    ...options,
                    widthMode: adaptiveContentWidth ? 'adaptive' : 'standard',
                    ...baseOption()
                }
            },
            pivotTableOptions: options => {
                const colorConfig = {
                    columnHeadBgColor,
                    columnHeadTextColor,
                    headlineTextColor,
                    headlineBgColor
                }
                const headerStyleColor = (textColor, bgColorKey, key?) => {
                    return {
                        headerStyle: {
                            bgColor: args =>
                                (key && formatALertColor(args.dataValue, key)?.bgColor) ||
                                colorConfig?.[bgColorKey],
                            color: args =>
                                (key && formatALertColor(args.dataValue, key)?.color) ||
                                colorConfig?.[textColor]
                        }
                    }
                }
                const getLabel = key =>
                    tableColumns?.find(ele => ele.prop === key)
                        ? (tableColumns?.find(ele => ele.prop === key)?.label ?? key)
                        : key
                const indicatorsList =
                    options.indicators?.map(ele => ({
                        ...ele,
                        width: returnTableWidth(ele.indicatorKey),
                        title: getLabel(ele.title),
                        style: {
                            ...commonStyle(
                                ele.indicatorKey,
                                {
                                    contentTextColor,
                                    contentBgColor
                                },
                                'pivotTable'
                            ),
                            textAlign: textAlign || TableTextAlignDefault,
                            ...getBorderConfig()
                        },
                        format: val => valueFormat(val, ele.indicatorKey)
                    })) || []
                const newOptions = {
                    ...options,
                    overscrollBehavior: 'none',
                    widthMode: adaptiveContentWidth ? 'adaptive' : 'standard',
                    widthAdaptiveMode: 'all',
                    autoFillWidth:
                        !indicatorsList.length || indicatorsList.some(ele => ele.width === 'auto'),
                    rows:
                        options.rows?.map(ele => ({
                            ...ele,
                            width: returnTableWidth(ele.dimensionKey),
                            title: getLabel(ele.title),
                            headerStyle: {
                                ...headerStyleColor(
                                    'headlineTextColor',
                                    'headlineBgColor',
                                    ele.dimensionKey
                                ).headerStyle,
                                textStick: 'center',
                                textStickBaseOnAlign: true,
                                ...getBorderConfig()
                            },
                            headerFormat: val => valueFormat(val, ele.dimensionKey)
                        })) || [],
                    columns:
                        options.columns?.map(ele => ({
                            ...ele,
                            title: getLabel(ele.title),
                            headerStyle: {
                                ...headerStyleColor(
                                    'columnHeadTextColor',
                                    'columnHeadBgColor',
                                    ele.dimensionKey
                                ).headerStyle,
                                ...getBorderConfig()
                            },
                            headerFormat: val => valueFormat(val, ele.dimensionKey)
                        })) || [],
                    indicators: indicatorsList
                }
                return {
                    ...newOptions,
                    ...baseOption(),
                    theme: {
                        // 这是设置复杂表格左侧有未能改变的颜色
                        ...baseOption().theme,
                        defaultStyle: {
                            ...baseOption().theme.defaultStyle,
                            bgColor:
                                headerStyleColor('columnHeadTextColor', 'columnHeadBgColor')
                                    ?.headerStyle?.bgColor || '#e9eff4',
                            color:
                                headerStyleColor('columnHeadTextColor', 'columnHeadBgColor')
                                    ?.headerStyle?.color || '#000',
                            ...getBorderConfig(),
                            textAlign: textAlign || TableTextAlignDefault
                        }
                    }
                }
            },
            extensionConfig
        }
    }
    return {
        formatConfig
    }
}

export default useTableConfig
