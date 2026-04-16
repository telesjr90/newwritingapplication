import { ValidationRule } from './ValidationSchema';

export class ValidationRuleGenerator {
  static createRangeRule<T>(
    field: keyof T,
    min: number,
    max: number,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_range`,
      description: `Validates that ${String(field)} is between ${min} and ${max}`,
      severity: 'error',
      validate: (value: T) => {
        const fieldValue = value[field];
        return typeof fieldValue === 'number' && fieldValue >= min && fieldValue <= max;
      },
      message: `${String(field)} must be between ${min} and ${max}`,
      ...options,
    };
  }

  static createRequiredRule<T>(
    field: keyof T,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_required`,
      description: `Validates that ${String(field)} is not null or undefined`,
      severity: 'error',
      validate: (value: T) => value[field] != null,
      message: `${String(field)} is required`,
      ...options,
    };
  }

  static createPatternRule<T>(
    field: keyof T,
    pattern: RegExp,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_pattern`,
      description: `Validates that ${String(field)} matches pattern ${pattern}`,
      severity: 'error',
      validate: (value: T) => {
        const fieldValue = value[field];
        return typeof fieldValue === 'string' && pattern.test(fieldValue);
      },
      message: `${String(field)} must match pattern ${pattern}`,
      ...options,
    };
  }

  static createEnumRule<T>(
    field: keyof T,
    allowedValues: any[],
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_enum`,
      description: `Validates that ${String(field)} is one of: ${allowedValues.join(', ')}`,
      severity: 'error',
      validate: (value: T) => allowedValues.includes(value[field]),
      message: `${String(field)} must be one of: ${allowedValues.join(', ')}`,
      ...options,
    };
  }

  static createCustomRule<T>(
    name: string,
    validator: (value: T) => boolean,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name,
      description: options.description || `Custom validation rule: ${name}`,
      severity: 'error',
      validate: validator,
      message: options.message || `Validation failed for rule: ${name}`,
      ...options,
    };
  }

  static createDependencyRule<T>(
    field: keyof T,
    dependentField: keyof T,
    validator: (fieldValue: any, dependentValue: any) => boolean,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_depends_on_${String(dependentField)}`,
      description: `Validates ${String(field)} based on ${String(dependentField)}`,
      severity: 'error',
      validate: (value: T) => validator(value[field], value[dependentField]),
      message: options.message || `${String(field)} validation failed based on ${String(dependentField)}`,
      ...options,
    };
  }

  static createArrayLengthRule<T>(
    field: keyof T,
    minLength: number,
    maxLength: number,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_array_length`,
      description: `Validates that ${String(field)} array length is between ${minLength} and ${maxLength}`,
      severity: 'error',
      validate: (value: T) => {
        const fieldValue = value[field];
        return Array.isArray(fieldValue) && 
               fieldValue.length >= minLength && 
               fieldValue.length <= maxLength;
      },
      message: `${String(field)} must have between ${minLength} and ${maxLength} items`,
      ...options,
    };
  }

  static createTypeRule<T>(
    field: keyof T,
    expectedType: string,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_type`,
      description: `Validates that ${String(field)} is of type ${expectedType}`,
      severity: 'error',
      validate: (value: T) => typeof value[field] === expectedType,
      message: `${String(field)} must be of type ${expectedType}`,
      ...options,
    };
  }

  static createConditionalRule<T>(
    field: keyof T,
    condition: (value: T) => boolean,
    validator: (fieldValue: any) => boolean,
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_conditional`,
      description: `Conditionally validates ${String(field)}`,
      severity: 'error',
      validate: (value: T) => !condition(value) || validator(value[field]),
      message: options.message || `${String(field)} validation failed`,
      ...options,
    };
  }

  static createUniqueRule<T>(
    field: keyof T,
    getCollection: () => T[],
    options: Partial<ValidationRule<T>> = {}
  ): ValidationRule<T> {
    return {
      name: `${String(field)}_unique`,
      description: `Validates that ${String(field)} is unique in the collection`,
      severity: 'error',
      validate: (value: T) => {
        const collection = getCollection();
        return collection.filter(item => item[field] === value[field]).length === 1;
      },
      message: `${String(field)} must be unique`,
      ...options,
    };
  }
} 