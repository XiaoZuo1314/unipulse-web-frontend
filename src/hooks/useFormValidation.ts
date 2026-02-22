import { reactive, computed } from 'vue'

// 验证规则类型定义
export interface ValidationRule {
  pattern?: RegExp // 格式要求（比如：密码必须包含字母和数字）
  required?: boolean // 是否必填（比如：用户名不能为空）
  message?: string // 错误提示（比如："密码格式不正确"）
  validator?: (value: string, formData?: any) => boolean | string // 自定义验证函数（返回true或错误消息字符串）
}

// 验证规则配置
export interface ValidationRules {
  [key: string]: ValidationRule
}

// 字段名称映射--用于显示错误提示时，将英文键名转为中文，比如username-用户名
export interface FieldNames {
  [key: string]: string
}

// 表单验证配置
export interface FormValidationConfig<T> {
  rules: ValidationRules // 验证规则
  fieldNames: FieldNames // 字段名称映射
  formData: T // 表单数据
}

// 表单验证hooks
/**
 * 表单验证hooks
 * @param config 表单验证配置
 * @return 包含验证函数和错误信息的对象
 */
export function useFormValidation<T extends Record<string, any>>(config: FormValidationConfig<T>) {
  const { rules, fieldNames, formData } = config

  // 错误信息存储
  const errors = reactive<Record<string, string>>({})

  // 初始化错误对象
  Object.keys(formData).forEach((key) => {
    errors[key] = ''
  })

  // 验证单个字段
  const validateField = (field: keyof T, value: string): boolean => {
    const fieldKey = field as string
    const rule = rules[fieldKey]
    if (!rule) {
      errors[fieldKey] = ''
      return true
    }

    // 必填验证
    if (rule.required && !value) {
      const fieldName = fieldNames[fieldKey] || fieldKey
      errors[fieldKey] = rule.message || `${fieldName}不能为空`
      return false
    }

    // 自定义验证器
    if (rule.validator) {
      const result = rule.validator(value, formData)
      if (typeof result === 'string') {
        errors[fieldKey] = result
        return false
      }
      if (!result) {
        errors[fieldKey] = rule.message || '验证失败'
        return false
      }
    }

    // 正则表达式验证
    if (rule.pattern && value && !rule.pattern.test(value)) {
      errors[fieldKey] = rule.message || '格式不正确'
      return false
    }

    errors[fieldKey] = ''
    return true
  }

  // 验证整个表单
  const validateForm = (): boolean => {
    let isValid = true
    Object.keys(formData).forEach((key) => {
      const fieldValid = validateField(key as keyof T, formData[key])
      if (!fieldValid) {
        isValid = false
      }
    })
    return isValid
  }

  // 清除字段错误
  const clearFieldError = (field: keyof T) => {
    errors[field as string] = ''
  }

  // 清除所有错误
  const clearAllErrors = () => {
    Object.keys(errors).forEach((key) => {
      errors[key] = ''
    })
  }

  // 检查是否有错误
  const hasErrors = computed(() => {
    return Object.values(errors).some((error) => error !== '')
  })

  // 获取特定字段的错误
  const getFieldError = (field: keyof T): string => {
    return errors[field as string] || ''
  }

  return {
    errors,
    validateField,
    validateForm,
    clearFieldError,
    clearAllErrors,
    hasErrors,
    getFieldError,
  }
}

// 预定义的验证规则
export const commonValidationRules = {
  // 用户名验证（4-20个字符，字母、数字、下划线）
  username: {
    pattern: /^[a-zA-Z0-9_]{4,20}$/,
    required: true,
    message: '账号格式不正确：4-20个字符，仅支持字母、数字、下划线',
  },

  // 登录用户名验证（4-20个字符，字母、数字）
  loginUsername: {
    pattern: /^[a-zA-Z0-9]{4,20}$/,
    required: true,
    message: '账号格式不正确：4-20个字符，仅支持字母、数字',
  },

  // 昵称验证（2-20个字符，支持中文、字母、数字、下划线）
  nickname: {
    pattern: /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/,
    required: true,
    message: '用户名格式不正确：2-20个字符，支持中文、字母、数字、下划线',
  },

  // 登录密码验证（6-20个字符，必须包含字母和数字）
  loginPassword: {
    pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,20}$/,
    required: true,
    message: '密码格式不正确：6-20个字符，必须包含字母和数字',
  },

  // 注册密码验证（8-20个字符，必须包含字母和数字）
  registerPassword: {
    pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,20}$/,
    required: true,
    message: '密码格式不正确：6-20个字符，必须包含字母和数字',
  },

  // 确认密码验证
  confirmPassword: (passwordField: string = 'password') => ({
    required: true,
    validator: (value: string, formData: any) => {
      if (!value) return '确认密码不能为空'
      if (value !== formData[passwordField]) return '两次输入的密码不一致'
      return true
    },
  }),

  // 手机号验证（11位数字，以1开头）
  phone: {
    pattern: /^1[3-9]\d{9}$/,
    required: true,
    message: '手机号格式不正确：请输入正确的11位手机号',
  },
}
