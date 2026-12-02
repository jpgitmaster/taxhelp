import Image from 'next/image'
import { CirclePicker } from 'react-color'
import useGlobal from '@/controllers/global/useGlobal';
import Loader from '@/components/reusables/RotatingLoader';
import useQueryUsers from '@/controllers/users/api/queries';
import scss from './../documents/styles/CustomDropdown.module.scss'
import cs from './ScheduleCategoryDropdown.module.scss'
import ValidatorV3 from '@/components/reusables/validation/ValidatorV3'
import useMutationSchedules from '@/controllers/dashboard/api/mutations';
import { OPEN_EVENT } from '@/components/reusables/SearchDropdown'
import { useRef, useId, useEffect, MouseEvent, Dispatch, SetStateAction, useState, ChangeEvent } from 'react'
export default function ScheduleCategoryDropdown(props: {
    err: boolean
    doc: {
        selectedCategory: {
            name: string,
            color: string
        }
    }
    categorySearch: string
    schedCategories: {
        id: number,  name: string, color: string
    }[]
    categoryLoader: boolean
    displayCategory: boolean
    setCategorySearch: Dispatch<SetStateAction<string>>
    setDisplayCategory: Dispatch<SetStateAction<boolean>>

    handleToggle(dropdown: string): void
    handleSelectCategory(selectedCategory: {
        id: number | null,
        name: string,
        color: string
    }): void

}) {
    const {
        doc,
        err,
        categorySearch,
        categoryLoader,
        displayCategory,
        schedCategories,
        
        setCategorySearch,
        setDisplayCategory,

        handleToggle,
        handleSelectCategory,
    } = props
    const {
        handleBlur,
    } = useGlobal()
    const {
        updateCategory,
        createCategory,
    } = useMutationSchedules()
    const {
        getUser
    } = useQueryUsers()
    const { data: user } = getUser()
    const [catErr, setCatErr] = useState<Record<string, string>>({
        name: '',
        color: ''
    })
    const [loader, setLoader] = useState(false)
    const [editCat, setEditCat] = useState<{
        id: number
        name: string
        color: string
    } | null>(null)
    const [cat, setCat] = useState({ name: '', color: '' })
    const [displayAddCat, setDisplayAddCat] = useState(false)
    
    const fieldValidations = {
        name: { usename: 'Category Name', required: true },
        color: { usename: 'Color', required: true },
    }
    // CLICK OUTSIDE
    const useOutsideClick = (callback: () => void) => {
        const ref = useRef<HTMLDivElement>(null)
    
        useEffect(() => {
        const handleClick = () => {
            callback();
        };
    
        document.addEventListener('click', handleClick);
    
        return () => {
            document.removeEventListener('click', handleClick);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []);
    
        return ref;
    };
    const handleClickOutside = () => {
        setDisplayCategory(false)
    };
    const handleHeaderClick = (event: MouseEvent<HTMLElement>) => {
        event.stopPropagation();
    };
    const ref = useOutsideClick(handleClickOutside)

    // Joins SearchDropdown's "only one open at a time" broadcast, since stopPropagation
    // above would otherwise block other dropdowns' outside-click listeners from firing.
    const id = useId()
    useEffect(() => {
        const handleOtherOpen = (e: Event) => {
            const customEvent = e as CustomEvent<string>
            if (customEvent.detail !== id) setDisplayCategory(false)
        }
        window.addEventListener(OPEN_EVENT, handleOtherOpen)
        return () => window.removeEventListener(OPEN_EVENT, handleOtherOpen)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = event.target
        // setRole({ ...role, [name]: value });
        setCat({
            ...cat,
            [name]: value
        })
        setCatErr({ name: '', color: '' })
    }
    // HANDLE COLOR CHANGES
    const handleColorChange = (color: { hex: string }) => {
        setCat({
            ...cat,
            color: color.hex
        })
        setCatErr({ name: '', color: '' })
    }
    const handleCreateCategory = async () => {
        setLoader(true)
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, cat)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setLoader(false)
                // flat field validations always yield string messages (the
                // { value } shape only appears for nested array validations)
                setCatErr(validation_errors as Record<string, string>)
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        createCategory.mutate(cat, {
            onSuccess: (res) => {
                // Attach the newly created category directly, not just add it to the list.
                const created = res?.category
                if (created) {
                    handleSelectCategory({
                        id: created.id,
                        name: created.name,
                        color: created.color,
                    })
                }
                setCat({ name: '', color: '' })
                setCatErr({ name: '', color: '' })
                setDisplayAddCat(false)
                setDisplayCategory(false)
                setLoader(false)
            }
        })

    }

    const handleUpdateCategory = () => {
        if (!editCat) return

        setLoader(true)
        const {
            validation_errors,
            validation_has_error,
        } = ValidatorV3(fieldValidations, cat)
        if (validation_has_error) {
            const timer = setTimeout(() => {
                setLoader(false)
                // flat field validations always yield string messages (the
                // { value } shape only appears for nested array validations)
                setCatErr(validation_errors as Record<string, string>)
                return false
            }, 500)
            return () => clearTimeout(timer)
        }

        updateCategory.mutate(
            { id: editCat.id, name: cat.name, color: cat.color },
            {
                onSuccess: () => {
                    if (doc.selectedCategory.name === editCat.name) {
                        handleSelectCategory({
                            id: editCat.id,
                            name: cat.name,
                            color: cat.color
                        })
                    }
                    setEditCat(null)
                    setCat({ name: '', color: '' })
                    setDisplayAddCat(false)
                    setLoader(false)
                }
            }
        )
    }
    const isEditing = !!editCat;
    const categoryLimits = {
        basic: 2,
        pro: 5,
        enterprise: Infinity,
    } as const;

    type Plan = keyof typeof categoryLimits;
    const categoryCount = schedCategories?.length || 0;
    const plan = user?.subscription?.plan as Plan | undefined;
    const isEnterprise = plan === 'enterprise';
    const limit = plan ? categoryLimits[plan] : 0;
    const canCreateCategory = categoryCount < limit;
    return (
        <div className={scss.customDropdown} onClick={handleHeaderClick}>
            <div className={scss.dropdownInput + ' ' + cs.triggerBox + (err ? ' '+scss.err : '')} onClick={() => {
                if (!displayCategory) window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }))
                handleToggle('categories')
            }} ref={ref}
                role="combobox"
                aria-labelledby="selectedCategory"
                aria-expanded={displayCategory}
                aria-controls="scheduleCategoryPanel"
                tabIndex={0}
            >
                <div className={scss.arrow +' '+ (displayCategory ? scss.open : scss.close)}>
                    <Image src='/svgs/arrowDown.svg' alt='Arrow Down Icon' priority width={12} height={12} unoptimized={true} />
                </div>
                <div className={scss.selected + ' ' + cs.triggerValue}>
                    {
                        doc.selectedCategory.name ?
                        <>
                            <span className={cs.dot} style={{ backgroundColor: doc.selectedCategory.color }}></span>
                            {doc.selectedCategory.name}
                        </>
                        :
                        <span className={scss.placeholder}>Select category</span>
                    }
                </div>
            </div>
            {
                displayCategory &&
                <div id="scheduleCategoryPanel" className={scss.dropwdownList + ' ' + cs.panel}>
                    {(categoryLoader || loader) && (
                        <Loader scss={scss} position='absolute' />
                    )}
                    {
                        !displayAddCat ?
                        <>
                            {isEnterprise && (
                                <div className={scss.dropwdownSearch + ' ' + scss.npt}>
                                    <div className={scss.searchIcon}>
                                        <Image
                                            src="/svgs/search.svg"
                                            alt="Search"
                                            priority
                                            width={12}
                                            height={12}
                                            unoptimized={true}
                                        />
                                    </div>

                                    <input
                                        type="text"
                                        name="categorySearch"
                                        value={categorySearch}
                                        placeholder="Enter category name..."
                                        onChange={(e) => setCategorySearch(e.target.value)}
                                    />
                                </div>
                            )}
                            <div className={cs.panelHead}>
                                <span className={cs.panelTitle}>Categories</span>
                                {Number.isFinite(limit) && limit > 0 && (
                                    <span className={cs.usage}>{categoryCount} of {limit} used</span>
                                )}
                            </div>
                            {
                                schedCategories?.length ?
                                <ul className={cs.catList}>
                                    {schedCategories.map((option: { id: number,  name: string, color: string }) =>
                                        <li key={option.id} onClick={() => {
                                            setDisplayCategory(false)
                                            handleSelectCategory(option)
                                        }}>
                                            <span className={cs.dot} style={{ backgroundColor: option.color }}></span>
                                            <span className={cs.catName}>{option.name}</span>

                                            <button type='button' className={cs.editBtn}
                                                aria-label={'Edit '+option.name}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setEditCat(option);   // load selected category into edit mode
                                                    setDisplayAddCat(true); // reuse the form UI
                                                    setCat({ name: option.name, color: option.color });
                                                }}
                                            >
                                                <Image src='/svgs/edit.svg' alt='Edit' priority width={14} height={14} unoptimized={true} />
                                            </button>
                                        </li>
                                    )}
                                </ul>
                                :
                                <div className={cs.emptyState}>
                                    <strong>No categories yet</strong>
                                    <span>Create one to color-code your schedules.</span>
                                </div>
                            }
                            <div className={cs.panelFoot}>
                                {
                                    canCreateCategory ?
                                    <button
                                        type="button"
                                        className={cs.addBtn}
                                        onClick={() => {
                                            setEditCat(null);
                                            setCat({ name: "", color: "" });
                                            setDisplayAddCat(true);
                                        }}
                                    >
                                        + New category
                                    </button>
                                    : plan ?
                                    <p className={cs.limitNote}>
                                        All {limit} category slots on your {plan} plan are in use.
                                        Edit an existing category or upgrade your plan to add more.
                                    </p>
                                    : null
                                }
                            </div>
                        </>
                        :
                        <div className={cs.catForm}>
                            <div className={cs.formHead}>
                                {isEditing ? 'Edit category' : 'New category'}
                            </div>
                            <input
                                type='text'
                                name='name'
                                placeholder='Category name'
                                value={cat.name}
                                maxLength={30}
                                onKeyUp={handleBlur}
                                onChange={handleChange}
                                className={cs.nameInput + ((catErr.name || catErr.color) ? ' '+cs.hasErr : '')}
                            />
                            <span className={cs.formErr}>{catErr.name ? catErr.name : catErr.color ? catErr.color : ''}&nbsp;</span>
                            <div className={cs.colorRow}>
                                <div className={cs.previewPill}>
                                    <span className={cs.dot} style={{ backgroundColor: cat.color || '#ccc' }}></span>
                                    <span className={cs.previewName + (cat.name ? '' : ' '+cs.ghost)}>
                                        {cat.name || 'Category preview'}
                                    </span>
                                </div>
                                <CirclePicker
                                    width='220px'
                                    circleSize={15}
                                    circleSpacing={8}
                                    onChangeComplete={handleColorChange}
                                    color={cat.color || ''}
                                />
                                <label className={cs.customColorSwatch} title='Pick a custom color'>
                                    <input
                                        type='color'
                                        value={cat.color || '#000000'}
                                        onChange={(e) => handleColorChange({ hex: e.target.value })}
                                    />
                                </label>
                            </div>
                            <div className={cs.formFoot}>
                                <button type='button' className={cs.cancelBtn}
                                    onClick={() => {
                                        setEditCat(null);
                                        setDisplayAddCat(false);
                                        setCat({ name: '', color: '' });
                                        setCatErr({ name: '', color: '' });
                                    }}
                                >
                                    Cancel
                                </button>
                                <button type='button' className={cs.saveBtn}
                                    onClick={isEditing ? handleUpdateCategory : handleCreateCategory}
                                >
                                    {isEditing ? 'Update category' : 'Save category'}
                                </button>
                            </div>
                        </div>
                    }
                </div>
            }
        </div>
    );
}