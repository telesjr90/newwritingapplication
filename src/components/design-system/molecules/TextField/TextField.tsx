import {
  TextField as MuiTextField,
  TextFieldProps as MuiTextFieldProps,
  styled,
} from '@mui/material';
import { debounce } from 'lodash';
import React from 'react';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

export interface ValidationRule {
  test: (value: string) => boolean;
  message: string;
}

export interface TextFieldProps extends Omit<MuiTextFieldProps, 'variant'> {
  validationRules?: ValidationRule[];
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceInterval?: number;
  trackingId?: string;
}

const StyledTextField = styled(MuiTextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    transition: theme.transitions.create(['border-color', 'box-shadow']),
    '&.Mui-focused': {
      boxShadow: `0 0 0 2px ${theme.palette.primary.main}25`,
    },
  },
  '& .MuiFormHelperText-root': {
    marginLeft: 0,
  },
}));

export const TextField: React.FC<TextFieldProps> = ({
  validationRules = [],
  validateOnChange = true,
  validateOnBlur = true,
  debounceInterval = 300,
  trackingId,
  onChange,
  onBlur,
  value,
  error,
  helperText,
  ...props
}) => {
  const { trackEvent } = useMonitoring();
  const [localError, setLocalError] = React.useState<string | undefined>();
  const [isDirty, setIsDirty] = React.useState(false);

  const validate = React.useCallback(
    (currentValue: string) => {
      for (const rule of validationRules) {
        if (!rule.test(currentValue)) {
          setLocalError(rule.message);
          return false;
        }
      }
      setLocalError(undefined);
      return true;
    },
    [validationRules]
  );

  const debouncedValidate = React.useMemo(
    () => debounce(validate, debounceInterval),
    [validate, debounceInterval]
  );

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      setIsDirty(true);

      if (validateOnChange) {
        debouncedValidate(newValue);
      }

      if (trackingId) {
        trackEvent('textfield_change', {
          fieldId: trackingId,
          value: newValue,
        });
      }

      onChange?.(event);
    },
    [onChange, validateOnChange, debouncedValidate, trackEvent, trackingId]
  );

  const handleBlur = React.useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      if (validateOnBlur && isDirty) {
        validate(event.target.value);
      }

      if (trackingId) {
        trackEvent('textfield_blur', {
          fieldId: trackingId,
          value: event.target.value,
        });
      }

      onBlur?.(event);
    },
    [onBlur, validateOnBlur, isDirty, validate, trackEvent, trackingId]
  );

  React.useEffect(() => {
    return () => {
      debouncedValidate.cancel();
    };
  }, [debouncedValidate]);

  const displayError = error || localError;
  const displayHelperText = displayError || helperText;

  return (
    <StyledTextField
      error={!!displayError}
      helperText={displayHelperText}
      onChange={handleChange}
      onBlur={handleBlur}
      value={value}
      variant="outlined"
      {...props}
    />
  );
};
