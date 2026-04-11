import { useAppContext } from '../store';
import { v4 as uuidv4 } from 'uuid';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { Category, SubCategory } from '../types';

const filterCat = createFilterOptions<Category>();
const filterSubCat = createFilterOptions<SubCategory>();

const sxCombobox = {
  '& .MuiOutlinedInput-root': {
     borderRadius: '0.5rem',
     '& fieldset': { borderColor: '#d1d5db' },
     '&:hover fieldset': { borderColor: '#9ca3af' },
     '&.Mui-focused fieldset': { borderColor: '#3b82f6', borderWidth: '2px' }
  }
};

export const CategorySelect = ({ value, onChange, label, className }: any) => {
  const { data } = useAppContext();
  return (
    <Autocomplete
      className={className}
      value={value}
      onChange={(_event, newValue) => {
        onChange(newValue);
      }}
      filterOptions={(options, params) => {
        const filtered = filterCat(options, params);
        const { inputValue } = params;
        const isExisting = options.some((option) => inputValue === option.name);
        if (inputValue !== '' && !isExisting) {
          filtered.push({ inputValue, name: `Add "${inputValue}"`, id: 'new' } as any);
        }
        return filtered;
      }}
      selectOnFocus clearOnBlur handleHomeEndKeys
      options={data.categories}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        if (option.inputValue) return option.inputValue;
        return option.name;
      }}
      renderOption={(props, option) => <li {...props} key={option.id + option.name}>{option.name}</li>}
      freeSolo
      renderInput={(params) => <TextField {...params} label={label} variant="outlined" sx={sxCombobox} />}
    />
  );
};

export const SubCategorySelect = ({ value, onChange, label, parentCategoryVal, className }: any) => {
  const { data } = useAppContext();
  const parentId = parentCategoryVal && typeof parentCategoryVal === 'object' && !parentCategoryVal.inputValue ? parentCategoryVal.id : null;
  const options = parentId ? data.subCategories.filter(sc => sc.categoryId === parentId) : [];
  
  return (
    <Autocomplete
      className={className}
      value={value}
      onChange={(_event, newValue) => onChange(newValue)}
      disabled={!parentCategoryVal}
      filterOptions={(opts, params) => {
        const filtered = filterSubCat(opts, params);
        const { inputValue } = params;
        const isExisting = opts.some((option) => inputValue === option.name);
        if (inputValue !== '' && !isExisting) {
          filtered.push({ inputValue, name: `Add "${inputValue}"`, id: 'new', categoryId: '' } as any);
        }
        return filtered;
      }}
      selectOnFocus clearOnBlur handleHomeEndKeys
      options={options}
      getOptionLabel={(option) => {
        if (typeof option === 'string') return option;
        if (option.inputValue) return option.inputValue;
        return option.name;
      }}
      renderOption={(props, option) => <li {...props} key={option.id + option.name}>{option.name}</li>}
      freeSolo
      renderInput={(params) => <TextField {...params} label={label} variant="outlined" sx={sxCombobox} placeholder={!parentCategoryVal ? 'Select category first' : ''} />}
    />
  );
};

export const useCategoryResolvers = () => {
  const { data, addCategory, addSubCategory } = useAppContext();

  const resolveCategoryId = (val: Category | string | null) => {
    if (!val) return null;
    if (typeof val === 'string') {
      const existing = data.categories.find(c => c.name.toLowerCase() === val.toLowerCase());
      if (existing) return existing.id;
      const newCat: Category = { id: uuidv4(), name: val };
      addCategory(newCat);
      return newCat.id;
    }
    if ((val as any).inputValue) {
      const newCat: Category = { id: uuidv4(), name: (val as any).inputValue };
      addCategory(newCat);
      return newCat.id;
    }
    return val.id;
  };

  const resolveSubCategoryId = (catId: string, val: SubCategory | string | null) => {
    const parentCat = data.categories.find(c => c.id === catId);
    const fallbackName = parentCat ? parentCat.name : 'General';
    
    if (!val) {
      const existing = data.subCategories.find(sc => sc.categoryId === catId && sc.name.toLowerCase() === fallbackName.toLowerCase());
      if (existing) return existing.id;
      const newSub: SubCategory = { id: uuidv4(), categoryId: catId, name: fallbackName };
      addSubCategory(newSub);
      return newSub.id;
    }
    if (typeof val === 'string') {
      const existing = data.subCategories.find(sc => sc.categoryId === catId && sc.name.toLowerCase() === val.toLowerCase());
      if (existing) return existing.id;
      const newSub: SubCategory = { id: uuidv4(), categoryId: catId, name: val };
      addSubCategory(newSub);
      return newSub.id;
    }
    if ((val as any).inputValue) {
      const newSub: SubCategory = { id: uuidv4(), categoryId: catId, name: (val as any).inputValue };
      addSubCategory(newSub);
      return newSub.id;
    }
    return val.id;
  };

  return { resolveCategoryId, resolveSubCategoryId };
};