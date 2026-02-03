export const addressOptions = [
    {
        value: '理大',
        label: '理大',
        children: [
            {
                value: 'A教学楼',
                label: 'A教学楼',
                children: [
                    {
                        value: 'F1',
                        label: 'F1'
                    },
                    {
                        value: 'F2',
                        label: 'F2'
                    },
                    {
                        value: 'F3',
                        label: 'F3'
                    }
                ]
            },
            {
                value: 'B教学楼',
                label: 'B教学楼',
                children: [
                    {
                        value: 'F1',
                        label: 'F1'
                    },
                    {
                        value: 'F2',
                        label: 'F2'
                    },
                    {
                        value: 'F3',
                        label: 'F3'
                    }
                ]
            }
        ]
    },
    {
        value: '理大1',
        label: '理大1',
        children: [
            {
                value: 'c教学楼',
                label: 'c教学楼',
                children: [
                    {
                        value: 'F1',
                        label: 'F1'
                    },
                    {
                        value: 'F2',
                        label: 'F2'
                    },
                    {
                        value: 'F3',
                        label: 'F3'
                    }
                ]
            },
            {
                value: 'f教学楼',
                label: 'f教学楼',
                children: [
                    {
                        value: 'F1',
                        label: 'F1'
                    },
                    {
                        value: 'F2',
                        label: 'F2'
                    },
                    {
                        value: 'F3',
                        label: 'F3'
                    }
                ]
            }
        ]
    }
]
export const borderStyleOptions = [
    {
        value: 'solid',
        label: 'solid'
    },
    {
        value: 'dotted',
        label: 'dotted'
    },
    {
        value: 'double',
        label: 'double'
    },
    {
        value: 'dashed',
        label: 'dashed'
    },
    {
        value: 'inset',
        label: 'inset'
    },
    {
        value: 'outset',
        label: 'outset'
    },
    {
        value: 'ridge',
        label: 'ridge'
    },
    {
        value: 'none',
        label: 'none'
    }
]
export const style = `
:host {
    background: none;
    position: relative;
    display: block;
    height:100%;
}
.grid-style {
    max-width:400px;
    padding:10px 10px 0px 10px;
}
.grid-style .head {
    height:30px;
    color:#1B1D1F;
    font-size:14px;
    display: flex;
    align-items: center;
    margin-bottom: 22px;
}
.grid-style .head::before {
    content:"";
    display:inline-block;
    height:14px;
    width:2px;
    background:#4166FF;
    margin-right:5px;
}
.ctr-input {
    width:226px;
    border-color: #E2E4F0;
}
.base-form .el-form-item__label {
    width: 75px;
    font-size: 12px;
    align-items: center;
    height: auto;
}
.base-form .el-form-item {
    margin-bottom: 22px;
}
.box-flex {
    display:flex;
    align-items: center;
}
.ctr-number {
    width:75px;
}
.ctr-number.el-input-number .el-input__wrapper {
    padding-left:20px;
    padding-right:20px;
}
.ctr-number .el-input-number__decrease, .ctr-number .el-input-number__increase{
    width:20px;
}
.color-list {
    display:flex;
}
.color-list .color-el {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    margin: 0px 0px 0px 15px;
    margin:0px 0px 0px 15px;
    cursor:pointer;
}
.color-list .color-el:hover {
    opacity: 0.7;
}
.el-color-picker__color {
    border: none;
}
.el-color-picker__color-inner {
    border-radius:3px
}
.el-color-picker__color-inner .is-icon-arrow-down {
    display: none;
}
.transparent{
    background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAolJREFUWEftmLFrFEEUxt/biRwWYiOyt/vW5kAsFJQE9F8QGwuFlGKRqGgrAbGxCdgqRNMJggSJ2Fhrp6IBwUrhijD7do94FpJCPW73eQNZOc69nT0IuUGy7b15++Obed98twi7+DDzWwA4AwDbAJAi4hcA2Miy7DURfUDEfNLX4aQLquqZ+SMAzJbViEiMiE/zPH8YRRHXfW8tQBFRiJjZmlYBFmtF5D0RnbP1Kn63AjLzPCKeCoLgjq1pHUCz5WEYztl6WQFFZIaZHyDiNRFZJaJFW9M9A9RaH1RKPReRCwbKKUCjXJqmLws45wDjOF4x2zq8nc4oaAYCAJ6NnjUnAI2VpGl6b+BTR0qGYUtEtG1IEPE4AByy1G2LyNeqml6vt9ZqtX6YGqvNmCKt9YLneY9rAM4FQbBRVZckyayIGEMf+4jIChHdcBYQAH4rpY75vr/lpII7znGFiJ44C5jn+WIURav7gKOTUGdIzJp9Bcd5yP+n4E5MP2Axzjee5/1zBZZcibcBoGUx9DYi3reZPgBsBkHQRWb+BQANC+D08iAzfwOAsvv3L/NUw0Icx58R8aSzCiZJYpLzJZcBl0Rk2VlArfVZz/PeOQsoIh4zbyIijYOc6pAYKGY2W7zkLKDWOhz8OV9HxJkySBHZU6PO8zwjok/OJmrXI39XRE4Q0XcnFVRKzfu+v1YcNacStYg8IqLrw3PgDCAivmo2mxcRse8coIHLsuxyFEU/R11k6gqabQ3D8Naoci6cwa5S6ubwQJR5cC0F2+324UajsYyIV6vCLSJaP33EcXwaABYA4G5hJVU5oBZg0aDT6Rzt9/vnB+mnNIErpV6YmF4jztcumQiwdtddLPwD2sRFR5ftzQkAAAAASUVORK5CYII=);
    background-repeat: no-repeat;
    background-size: 100%;
    background-position: center center;
}
.color1 {
    background:#ebebeb;
}
.color2 {
    background:#c4c4c4;
}
.color3 {
    background:#a2a2a2;
}
.color4 {
    background:#8b8b8b;
}
.tool-btns{
    position: absolute;
    left:0;
    bottom:10px;
    width:100%;
    text-align:right;
    padding:10px 30px 10px 0px;
    background: 10px;
}
.tool-btns .el-button {
    margin:0px 10px;
    width:88px;
    height: 40px;
}
.active-grid-item {
    position: absolute;
    background: #fff;
    height: calc(100% - 0px);
    top: 0px;
    transition: left 0.5s;
    background: #fff;
    left:100%;
    z-index: 1;
}
.active-grid-item[show="true"] {
    left:0%;
    transition: left 0.5s;
}
.el-select__suffix,
.el-input__suffix {
    width: 23px;
    height: 23px;
    background: #F6F6F6;
    border-radius: 5px;
    justify-content: center;
}
.el-input__suffix .el-input__icon {
    margin-left:0px;
}
.el-input__wrapper, .el-select__wrapper {
    padding:1px 5px 1px 10px
}
.el-button {
    border-radius: 8px; 
    border: 1px solid #4166FF;
    color:#4166FF;
}
.el-button--primary {
    background-color: #4166ff;
    box-shadow: 0 2px 0 rgba(5, 88, 255, 0.06);
    color:#fff
}
.el-button:focus, .el-button:hover {
    color: #095bb0;
    border-color: #abc4df;
    background-color: #dfeeff;
}
.el-select .el-select__suffix .el-icon,
.el-input .el-input__suffix-inner .el-icon {
    width: 18px;
}
.el-select .el-select__suffix .el-icon::before,
.el-input .el-input__suffix-inner .el-icon::before {
    content: '';
    width:9px;
    height:5px;
    display: block;
    background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAKCAYAAAC5Sw6hAAAAAXNSR0IArs4c6QAAAW1JREFUKFN9kS1Pw1AUht/TNoRAQCCX0W5m64LAEQwOQ5hA8JFAMPwBDAiGYAiGAMMfwBBI+BCIEQwOQ3AIsm5m610ziYBACGl7yO26sbBuR9x77rnvfe75IIQWi8WGNG0kK0T5qhXrt+t6etl1P4qNRuNL6kgu8fjEmKr5dwCmGZwTNeuwLyRh7hCoAODJc5V5x3l9C0DjicwKMV8QkSLPDM6LmrUfBdMT5h6B8oGO2Wei1XqtdBmApOnJzDp8nBJBCwLMBdu2djthhmEegCjXvIYLBRuiWjprl9aG6elFUpRzAAMh7Ni2rW3pG4Z5BKKtUPvDvr8mRPmm9bad0R/MzJKCa4AGm2XiJPxxs6nhb/axJIRV7My2CxSUqWdmQbglwnCnmBmfYCwIUXr4379IUDCA8dSMoipFgEbDTN59z8/W65XHqCH0BElxPJ6aUlX1Xvqe5805TuU5CtLV7ChRMpmalPFqtfLSCyLjv1EkeQtxetHgAAAAAElFTkSuQmCC);
    background-size: 100%;
    background-repeat: no-repeat;
    background-position: center center;
}
.el-select .el-select__suffix .el-icon svg,
.el-input .el-input__suffix-inner .el-icon svg {
    display: none;
}
.el-color-picker .el-color-picker__empty {
    background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAolJREFUWEftmLFrFEEUxt/biRwWYiOyt/vW5kAsFJQE9F8QGwuFlGKRqGgrAbGxCdgqRNMJggSJ2Fhrp6IBwUrhijD7do94FpJCPW73eQNZOc69nT0IuUGy7b15++Obed98twi7+DDzWwA4AwDbAJAi4hcA2Miy7DURfUDEfNLX4aQLquqZ+SMAzJbViEiMiE/zPH8YRRHXfW8tQBFRiJjZmlYBFmtF5D0RnbP1Kn63AjLzPCKeCoLgjq1pHUCz5WEYztl6WQFFZIaZHyDiNRFZJaJFW9M9A9RaH1RKPReRCwbKKUCjXJqmLws45wDjOF4x2zq8nc4oaAYCAJ6NnjUnAI2VpGl6b+BTR0qGYUtEtG1IEPE4AByy1G2LyNeqml6vt9ZqtX6YGqvNmCKt9YLneY9rAM4FQbBRVZckyayIGEMf+4jIChHdcBYQAH4rpY75vr/lpII7znGFiJ44C5jn+WIURav7gKOTUGdIzJp9Bcd5yP+n4E5MP2Axzjee5/1zBZZcibcBoGUx9DYi3reZPgBsBkHQRWb+BQANC+D08iAzfwOAsvv3L/NUw0Icx58R8aSzCiZJYpLzJZcBl0Rk2VlArfVZz/PeOQsoIh4zbyIijYOc6pAYKGY2W7zkLKDWOhz8OV9HxJkySBHZU6PO8zwjok/OJmrXI39XRE4Q0XcnFVRKzfu+v1YcNacStYg8IqLrw3PgDCAivmo2mxcRse8coIHLsuxyFEU/R11k6gqabQ3D8Naoci6cwa5S6ubwQJR5cC0F2+324UajsYyIV6vCLSJaP33EcXwaABYA4G5hJVU5oBZg0aDT6Rzt9/vnB+mnNIErpV6YmF4jztcumQiwdtddLPwD2sRFR5ftzQkAAAAASUVORK5CYII=);
    background-repeat: no-repeat;
    background-size: 100%;
    background-position: center center;
    width: 17px;
    height: 17px;
}
.el-color-picker .el-color-picker__empty > svg {
    display:none
}
.ctr-number.el-input-number .el-input__wrapper {
    padding-left: 0px;
}
.ctr-number.el-input-number  .el-input-number__decrease {
    left: auto;
    right: 1px;
    height: calc(50% - 2px);
    bottom: 1px;
    top: auto;
    border-left: 1px solid #E2E4F0;
    border-bottom: 1px solid #E2E4F0;
    border-right:none;
    border-radius:0px;
    width: 16px;
    border-top-right-radius: 6px;
}
.ctr-number.el-input-number  .el-input-number__decrease:hover {
    opacity: 0.6
}
.ctr-number.el-input-number  .el-input-number__decrease .el-icon::before {
    content: '';
    width:9px;
    height:5px;
    display: block;
    background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAKCAYAAAC5Sw6hAAAAAXNSR0IArs4c6QAAAW1JREFUKFN9kS1Pw1AUht/TNoRAQCCX0W5m64LAEQwOQ5hA8JFAMPwBDAiGYAiGAMMfwBBI+BCIEQwOQ3AIsm5m610ziYBACGl7yO26sbBuR9x77rnvfe75IIQWi8WGNG0kK0T5qhXrt+t6etl1P4qNRuNL6kgu8fjEmKr5dwCmGZwTNeuwLyRh7hCoAODJc5V5x3l9C0DjicwKMV8QkSLPDM6LmrUfBdMT5h6B8oGO2Wei1XqtdBmApOnJzDp8nBJBCwLMBdu2djthhmEegCjXvIYLBRuiWjprl9aG6elFUpRzAAMh7Ni2rW3pG4Z5BKKtUPvDvr8mRPmm9bad0R/MzJKCa4AGm2XiJPxxs6nhb/axJIRV7My2CxSUqWdmQbglwnCnmBmfYCwIUXr4379IUDCA8dSMoipFgEbDTN59z8/W65XHqCH0BElxPJ6aUlX1Xvqe5805TuU5CtLV7ChRMpmalPFqtfLSCyLjv1EkeQtxetHgAAAAAElFTkSuQmCC);
    background-size: 100%;
    background-repeat: no-repeat;
    background-position: center center;
}
.ctr-number.el-input-number  .el-input-number__increase {
    height: calc(50% - 1px);
    bottom: auto;
    left: auto;
    right: 1px;
    top: 1px;
    border-left: 1px solid #E2E4F0;
    border-right:none;
    border-radius:0px;
    width: 16px;
    border-bottom-right-radius: 6px;
}
.ctr-number.el-input-number  .el-input-number__increase:hover {
    opacity: 0.6
}
.ctr-number.el-input-number  .el-input-number__increase .el-icon::before {
    content: '';
    width:9px;
    height:5px;
    display: block;
    background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAKCAYAAAC5Sw6hAAAAAXNSR0IArs4c6QAAAW1JREFUKFN9kS1Pw1AUht/TNoRAQCCX0W5m64LAEQwOQ5hA8JFAMPwBDAiGYAiGAMMfwBBI+BCIEQwOQ3AIsm5m610ziYBACGl7yO26sbBuR9x77rnvfe75IIQWi8WGNG0kK0T5qhXrt+t6etl1P4qNRuNL6kgu8fjEmKr5dwCmGZwTNeuwLyRh7hCoAODJc5V5x3l9C0DjicwKMV8QkSLPDM6LmrUfBdMT5h6B8oGO2Wei1XqtdBmApOnJzDp8nBJBCwLMBdu2djthhmEegCjXvIYLBRuiWjprl9aG6elFUpRzAAMh7Ni2rW3pG4Z5BKKtUPvDvr8mRPmm9bad0R/MzJKCa4AGm2XiJPxxs6nhb/axJIRV7My2CxSUqWdmQbglwnCnmBmfYCwIUXr4379IUDCA8dSMoipFgEbDTN59z8/W65XHqCH0BElxPJ6aUlX1Xvqe5805TuU5CtLV7ChRMpmalPFqtfLSCyLjv1EkeQtxetHgAAAAAElFTkSuQmCC);
    background-size: 100%;
    background-repeat: no-repeat;
    background-position: center center;
    transform: rotate(180deg);
}
.ctr-number.el-input-number .el-icon > svg {
    display:none;
}
.el-radio__input.is-checked .el-radio__inner{
    border-color: #4166ff;
    background: #ffffff;
}
.el-radio__input.is-checked .el-radio__inner::after {
    width: 8px;
    height: 8px;
    background-color: #4166ff;
}
.el-radio__input + .el-radio__label{
    color:#868B91
}
.el-radio__input.is-checked + .el-radio__label {
    color:#1B1D1F;
}
.el-input__inner,.el-textarea__inner {
    border-color: #E2E4F0;
}
.base-form .el-color-picker__trigger {
    width: 41px;
    height: 31px;   
    display: flex;
    align-items: center;
}
.base-form .el-color-picker__color {
    width:17px;
    height: 17px;
}
`
