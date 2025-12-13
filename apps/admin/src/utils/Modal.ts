import { createVNode, render, type VNode, type ExtractPropTypes } from 'vue'
import { ElDialog } from 'element-plus' // 正确的导入方式
import type { DialogProps } from 'element-plus'
import { singleton } from 'arg-singleton'

type DialogSlots = ExtractPropTypes<typeof ElDialog>['$slots']

class ModalClass {
    // 静态属性，用来保存主 Vue 实例的上下文
    _context: any

    // 打开模态框的方法
    open(props: Partial<Omit<DialogProps, 'modelValue'>>, slots?: DialogSlots) {
        const container = document.createElement('div')
        document.body.appendChild(container)

        // 销毁方法
        const destroy = () => {
            if (container && container.parentNode) {
                render(null, container)
                container.parentNode.removeChild(container)
            }
        }

        // 创建虚拟节点并传入属性和插槽
        const vnode = createVNode(
            ElDialog,
            {
                ...props,
                modelValue: true,
                'onUpdate:modelValue': (val: boolean) => {
                    if (vnode) {
                        vnode.component!.props.modelValue = val
                    }
                    if (!val) {
                        destroy()
                    }
                },
                onClosed: () => {
                    destroy()
                }
            },
            slots
        )

        // 传入 Vue 应用的上下文，保证共享主 Vue 环境
        if (this._context) {
            vnode.appContext = this._context
        }

        render(vnode, container)

        // 关闭方法
        const close = () => {
            if (vnode) {
                vnode.component!.props.modelValue = false
            }
        }

        return {
            close
        }
    }
}

// 单例模式
const ModalSingleton = singleton(ModalClass)

export const Modal = new ModalSingleton()
