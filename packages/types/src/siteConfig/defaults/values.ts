import type { DefaultConfigItem, ContactConfig, CompanyBaseConfig, BannerConfig } from './types'
import { DefaultConfigKey } from './types'
import { FormFieldType } from '../../dynamicForm'

/**
 * 默认联系方式配置的值
 */
export const defaultContactConfig: DefaultConfigItem<ContactConfig> = {
    key: DefaultConfigKey.CONTACT,
    value: {
        phone: '',
        tel: '',
        email: '',
        address: '',
        wechat_qr: '',
        weibo_qr: ''
    },
    description: '联系方式配置（电话、邮箱、地址、微信二维码、微博二维码等）',
    form_config: [
        {
            field: 'phone',
            label: '电话',
            type: FormFieldType.TEXT,
            placeholder: '请输入电话号码',
            default: ''
        },
        {
            field: 'tel',
            label: '座机',
            type: FormFieldType.TEXT,
            placeholder: '请输入座机号码',
            default: ''
        },
        {
            field: 'email',
            label: '邮箱',
            type: FormFieldType.TEXT,
            placeholder: '请输入邮箱地址',
            default: ''
        },
        {
            field: 'address',
            label: '地址',
            type: FormFieldType.TEXT,
            placeholder: '请输入地址',
            default: ''
        },
        {
            field: 'wechat_qr',
            label: '微信二维码',
            type: FormFieldType.IMAGE,
            description: '请上传微信二维码图片',
            default: ''
        },
        {
            field: 'weibo_qr',
            label: '微博二维码',
            type: FormFieldType.IMAGE,
            description: '请上传微博二维码图片',
            default: ''
        }
    ]
}

/**
 * 默认公司基础信息配置的值
 */
export const defaultCompanyBaseConfig: DefaultConfigItem<CompanyBaseConfig> = {
    key: DefaultConfigKey.COMPANY_BASE,
    value: {
        company_name: '',
        logo: '',
        slogan: '',
        icp: '',
        copyright: ''
    },
    description: '公司基础信息（公司名称、Logo、标语、ICP备案号、版权所有等）',
    form_config: [
        {
            field: 'company_name',
            label: '公司名称',
            type: FormFieldType.TEXT,
            placeholder: '请输入公司名称',
            required: true,
            default: ''
        },
        {
            field: 'logo',
            label: 'Logo',
            type: FormFieldType.IMAGE,
            description: '请上传公司Logo图片',
            default: ''
        },
        {
            field: 'slogan',
            label: '标语',
            type: FormFieldType.TEXT,
            placeholder: '请输入公司标语',
            default: ''
        },
        {
            field: 'icp',
            label: 'ICP备案号',
            type: FormFieldType.TEXT,
            placeholder: '请输入ICP备案号',
            default: ''
        },
        {
            field: 'copyright',
            label: '版权所有',
            type: FormFieldType.TEXT,
            placeholder: '请输入版权信息',
            default: ''
        }
    ]
}

/**
 * 默认轮播图配置的值
 */
export const defaultBannerConfig: DefaultConfigItem<BannerConfig> = {
    key: DefaultConfigKey.NY_BANNER,
    value: {
        carousel: [],
        banner: ''
    },
    description: '轮播图配置（各种背景图、轮播图）',
    form_config: [
        {
            field: 'carousel',
            label: '轮播图',
            type: FormFieldType.ARRAY_IMAGE,
            description: '请上传轮播图片（可上传多张）',
            default: []
        },
        {
            field: 'banner',
            label: '横幅图片',
            type: FormFieldType.IMAGE,
            description: '请上传横幅图片',
            default: ''
        }
    ]
}

/**
 * 生成所有默认配置项列表
 */
export function generateDefaultConfigItems(): DefaultConfigItem[] {
    return [defaultContactConfig, defaultCompanyBaseConfig, defaultBannerConfig]
}
