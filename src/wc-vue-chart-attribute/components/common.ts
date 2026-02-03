export const getClockDefaultConfig = () => ({
    // Add default config properties here as needed
    type: 'text',
    textConfig: {},
    dialConfig: {}
})

export const DefaultIframeConfig = {
    // Add default properties here
    url: '',
    scrolling: 'no'
}

export const urlReg = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/
