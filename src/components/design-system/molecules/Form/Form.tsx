import {
  Box,
  Button,
  CircularProgress,
  Grid,
  styled,
} from '@mui/material';
import React from 'react';
import { TextField } from '@/components/design-system/molecules/TextField';
import { useMonitoring } from '@/components/design-system/molecules/TextField/useMonitoring';

export interface FormField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  required?: boolean;
  validationRules?: Array<{
    test: (value: string) => boolean;
    message: string;
  }>;
  defaultValue?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  gridProps?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
  };
}

export interface FormProps {
  fields: FormField[];
  onSubmit: (values: Record<string, string>) => Promise<void>;
  submitLabel?: string;
  resetLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  gridSpacing?: number;
  trackingId?: string;
}

const StyledForm = styled('form')(({ theme }) => ({
  width: '100%',
  '& .form-actions': {
    marginTop: theme.spacing(3),
    display: 'flex',
    justifyContent: 'flex-end',
    gap: theme.spacing(2),
  },
}));

export const Form: React.FC<FormProps> = ({
  fields,
  onSubmit,
  submitLabel = 'Submit',
  resetLabel = 'Reset',
  loading = false,
  disabled = false,
  gridSpacing = 2,
  trackingId,
}) => {
  const { trackEvent } = useMonitoring();
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});

  // Initialize form values with default values
  React.useEffect(() => {
    const initialValues: Record<string, string> = {};
    fields.forEach((field) => {
      if (field.defaultValue !== undefined) {
        initialValues[field.name] = field.defaultValue;
      }
    });
    setValues(initialValues);
  }, [fields]);

  const validateField = React.useCallback(
    (name: string, value: string) => {
      const field = fields.find((f) => f.name === name);
      if (!field) {return '';}

      if (field.required && !value) {
        return `${field.label} is required`;
      }

      if (field.validationRules) {
        for (const rule of field.validationRules) {
          if (!rule.test(value)) {
            return rule.message;
          }
        }
      }

      return '';
    },
    [fields]
  );

  const validateForm = React.useCallback(() => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    fields.forEach((field) => {
      const value = values[field.name] || '';
      const error = validateField(field.name, value);
      if (error) {
        newErrors[field.name] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [fields, values, validateField]);

  const handleChange = React.useCallback(
    (name: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      setValues((prev) => ({ ...prev, [name]: newValue }));

      if (touched[name]) {
        const error = validateField(name, newValue);
        setErrors((prev) => ({ ...prev, [name]: error }));
      }

      if (trackingId) {
        trackEvent('form_field_change', {
          formId: trackingId,
          fieldName: name,
          value: newValue,
        });
      }
    },
    [touched, validateField, trackEvent, trackingId]
  );

  const handleBlur = React.useCallback(
    (name: string) => () => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      const error = validateField(name, values[name] || '');
      setErrors((prev) => ({ ...prev, [name]: error }));

      if (trackingId) {
        trackEvent('form_field_blur', {
          formId: trackingId,
          fieldName: name,
        });
      }
    },
    [values, validateField, trackEvent, trackingId]
  );

  const handleSubmit = React.useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();

      // Mark all fields as touched
      const newTouched: Record<string, boolean> = {};
      fields.forEach((field) => {
        newTouched[field.name] = true;
      });
      setTouched(newTouched);

      if (!validateForm()) {
        if (trackingId) {
          trackEvent('form_validation_failed', {
            formId: trackingId,
            errors,
          });
        }
        return;
      }

      try {
        if (trackingId) {
          trackEvent('form_submit', {
            formId: trackingId,
            values,
          });
        }

        await onSubmit(values);

        if (trackingId) {
          trackEvent('form_submit_success', {
            formId: trackingId,
          });
        }
      } catch (error) {
        if (trackingId) {
          trackEvent('form_submit_error', {
            formId: trackingId,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }
    },
    [fields, validateForm, values, onSubmit, errors, trackEvent, trackingId]
  );

  const handleReset = React.useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      const initialValues: Record<string, string> = {};
      fields.forEach((field) => {
        if (field.defaultValue !== undefined) {
          initialValues[field.name] = field.defaultValue;
        }
      });
      setValues(initialValues);
      setErrors({});
      setTouched({});

      if (trackingId) {
        trackEvent('form_reset', {
          formId: trackingId,
        });
      }
    },
    [fields, trackEvent, trackingId]
  );

  return (
    <StyledForm onSubmit={handleSubmit} onReset={handleReset}>
      <Grid container spacing={gridSpacing}>
        {fields.map((field) => (
          <Grid
            item
            key={field.name}
            xs={12}
            {...field.gridProps}
          >
            <TextField
              name={field.name}
              label={field.label}
              type={field.type}
              required={field.required}
              value={values[field.name] || ''}
              onChange={handleChange(field.name)}
              onBlur={handleBlur(field.name)}
              error={touched[field.name] && !!errors[field.name]}
              helperText={touched[field.name] ? errors[field.name] : ''}
              disabled={loading || disabled || field.disabled}
              fullWidth={field.fullWidth !== false}
              trackingId={trackingId ? `${trackingId}-${field.name}` : undefined}
            />
          </Grid>
        ))}
      </Grid>
      <Box className="form-actions">
        <Button
          type="reset"
          variant="outlined"
          disabled={loading || disabled}
        >
          {resetLabel}
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={loading || disabled}
          startIcon={loading && <CircularProgress size={20} />}
        >
          {submitLabel}
        </Button>
      </Box>
    </StyledForm>
  );
};
