import Image from 'next/image'
import { Rate } from 'antd'
import { ChangeEvent, KeyboardEvent, SyntheticEvent } from 'react'
import FormModal from '@/components/reusables/FormModal'
import Loader from '@/components/reusables/RotatingLoader'
import CustomContainer from '@/components/reusables/CustomContainer'
import scss from '@/pages/bookkeeper/dashboard/styles/Dashboard.module.scss'

interface PropsDefinition {
    open: boolean
    onCancel(): void
    loader: boolean
    selectedReport: {
        review_type: string
    }
    review: {
        description: string
    }
    handleBlur(event: KeyboardEvent<HTMLTextAreaElement>): void
    handleReviewChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void
    handleResubmit(event: KeyboardEvent<HTMLButtonElement>): void
    handleSubmit(event: SyntheticEvent<HTMLFormElement>): void
}

const FeedbackReportModal = ({
    open,
    onCancel,
    loader,
    selectedReport,
    review,
    handleBlur,
    handleReviewChange,
    handleResubmit,
    handleSubmit,
}: PropsDefinition) => (
    <FormModal open={open} width={520} onCancel={onCancel}>
        <div className={scss.addSchedule}>
            <h3 className={scss.addSchedLbl}>
                {selectedReport.review_type === 'bug' ? 'Bug Report' : 'Add Feedback'}
            </h3>
        </div>
        <form onSubmit={handleSubmit} className={scss.schedForm}>
            { loader && <Loader scss={scss} position='absolute' />}
            <div className={scss.cards}>
                {
                    selectedReport.review_type === 'feedback' &&
                    <CustomContainer scss={scss} plainLabel width={100} label='Rate'>
                        <Rate />
                    </CustomContainer>
                }
                {
                    selectedReport.review_type === 'bug' &&
                    <div className={scss.customFile+' '+scss.card+' '+scss.w100}>
                        <div className={scss.customFileUpload}>
                            <label className={scss.customFile}>
                                <input name='file' type='file' />
                                <div className={scss.empty_image}>
                                    <Image src='/svgs/reports.svg' alt='Empty Image' width={26} height={26} unoptimized />
                                </div>
                                <>
                                    <p>Browse or upload your file here</p>
                                    <span>
                                        Supported formats: .jpg, .png<br />
                                        Maximum file size: 5 MB
                                    </span>
                                </>
                            </label>
                        </div>
                    </div>
                }
                <CustomContainer
                    scss={scss}
                    plainLabel
                    width={100}
                    required={true}
                    label={selectedReport.review_type === 'bug' ? 'Bug Description' : 'Feedback'}
                    labelFor='description'
                >
                    <textarea
                        id='description'
                        maxLength={1000}
                        name='description'
                        onKeyUp={handleBlur}
                        onChange={handleReviewChange}
                        value={review.description}
                        style={{minHeight: '100px'}}
                    />
                </CustomContainer>
            </div>
            <button type='submit' className={scss.button+' '+scss.btnblue} style={{display: 'block', maxWidth: '300px', margin: '-10px auto 30px'}} onKeyDown={handleResubmit}>
                Submit {selectedReport.review_type === 'bug' ? 'Bug Report' : 'Feedback'}
            </button>
        </form>
    </FormModal>
)

export default FeedbackReportModal
