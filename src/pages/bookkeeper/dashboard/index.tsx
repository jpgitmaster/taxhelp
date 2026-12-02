import dayjs from 'dayjs';
import Image from 'next/image';
import { ReactElement } from 'react';
import { getSession } from 'next-auth/react';
import FullCalendar from '@fullcalendar/react';
import scss from './styles/Dashboard.module.scss';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import CMS_Layout from '@/components/layouts/CMS_Layout';
import PageHeader from '@/components/reusables/PageHeader';
import { initDashboard } from '@/controllers/dashboard/states';
import useDashboard from '@/controllers/dashboard/useDashboard';
import Toast from '@/components/reusables/Toast';
import type { GetServerSideProps, GetServerSidePropsContext } from 'next';
import { Session, PageProps } from '@/controllers/layouts/types/cms_types';
import ScheduleFormModal from '@/components/pages/bookkeeper/dashboard/ScheduleFormModal';
import FeedbackReportModal from '@/components/pages/bookkeeper/dashboard/FeedbackReportModal';
import type { NextPageWithLayout } from '@/pages/_app';

const Dashboard_V: NextPageWithLayout = () => {
  const {
    // STATES
    doc,
    user,
    review,
    events,
    upcomingEvents,
    status,
    mounted,
    dashboard,
    clientArr,
    isEditMode,
    isModalOpen,
    clientLoader,
    categorySearch,
    selectedReport,
    categoryLoader,
    calendarHeight,
    schedCategories,
    displayCategory,
    isReportModalOpen,
    successTitle,
    toastType,

    // SET STATES
    setDoc,
    setIsEditMode,
    setDashboard,
    openEventModal,
    setCategorySearch,
    setDisplayCategory,
    setIsReportModalOpen,

    // HANDLES
    handleDate,
    handleTimeFrom,
    handleTimeTo,
    handleBlur,
    handleToggle,
    handleSubmit,
    handleChange,
    handleResubmit,
    handleOpenModal,
    handleCloseModal,
    handleDateClick,
    handleEventClick,
    // Hidden with the feedback/bug-report section below until it's wired to a real backend feature.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    handleOpenReport,
    handleReviewChange,
    handleSelectClient,
    handleDeleteRecord,
    handleSelectCategory,
    clearSuccessMessage,
  } = useDashboard()
  const { message, loader } = status
  const isPro = user?.subscription?.plan === 'pro'
  return (
      <div className={scss.pageGradient}>
        <div className={scss.heroBanner}>
          <div className={scss.left}>
              <PageHeader
                  eyebrow={['Dashboard']}
                  title='Dashboard'
                  description='Manage schedules, reports, and user feedback in one place.'
              />

              <p className={scss.heroDescription}>
                  Your central control panel for monitoring activities, managing
                  calendar schedules, tracking system issues, and reviewing user
                  feedback in real time.
              </p>

              <div className={scss.featureRow}>
                  <div className={scss.featureItem}>
                      <span className={scss.featureIcon}>
                          <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                              <rect x='3' y='4' width='18' height='18' rx='2' />
                              <path d='M16 2v4' />
                              <path d='M8 2v4' />
                              <path d='M3 10h18' />
                          </svg>
                      </span>
                      <span>Smart Calendar Scheduling</span>
                  </div>

                  <span className={scss.featureDivider} />

                  <div className={scss.featureItem}>
                      <span className={scss.featureIcon}>
                          <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                              <path d='M12 9v4' />
                              <path d='M12 17h.01' />
                              <path d='M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z' />
                          </svg>
                      </span>
                      <span>Bug &amp; Issue Reporting</span>
                  </div>

                  <span className={scss.featureDivider} />

                  <div className={scss.featureItem}>
                      <span className={scss.featureIcon}>
                          <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round'>
                              <path d='M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' />
                          </svg>
                      </span>
                      <span>User Feedback Monitoring</span>
                  </div>
              </div>
          </div>

          <div className={scss.right}>
            <div className={scss.imageStack}>
              <span className={scss.imageAccent} />
              <span className={scss.imageAccentDots} />
              <div className={scss.imageContainer}>
                <Image src='/images/taxhelp_image_.JPG' alt='Manage Schedules, Reports & User Feedback in One Place' width={400} height={200} />
              </div>
              <div className={scss.imageChip}>
                <span className={scss.imageChipIcon}>✓</span>
                Always up to date
              </div>
            </div>
          </div>
      </div>
      
        <Toast
          show={!!message}
          type={toastType}
          title={successTitle || 'Success'}
          description={typeof message === 'string' ? message : ''}
          durationMs={5000}
          onClose={clearSuccessMessage}
        />
        <div className={scss.contentArea}>
          {/* STATS */}
          {/* <div className={scss.statsGrid}>
            <div className={scss.card}>
              <p>Total Events</p>
              <h2>12</h2>
            </div>
            <div className={scss.card}>
              <p>Upcoming</p>
              <h2>5</h2>
            </div>
            <div className={scss.card}>
              <p>Completed</p>
              <h2>7</h2>
            </div>
          </div> */}
          <div className={scss.scheduleWrapper}>
            {/* SIDEBAR: CREATE + UPCOMING SCHEDULES + CATEGORIES */}
            <aside className={scss.scheduleSidebar}>
              <button className={scss.button+' '+scss.btnblue+' '+scss.createScheduleBtn} onClick={() => {
                handleOpenModal()
              }}>
                + Create Schedule
              </button>
              <div className={scss.sideCard+' '+scss.upcomingList}>
                <h3>Upcoming Schedules</h3>
                <ul>
                  {
                    upcomingEvents.map((event: {
                      id: number
                      end: string
                      title: string
                      start: string
                      backgroundColor: string
                    }) =>
                      <li key={event.id} onClick={() => openEventModal(event)}>
                        <div  style={{backgroundColor: event.backgroundColor}} className={scss.categoryColor}></div>
                        <div>
                          <strong>
                            {event.title}
                          </strong>
                          <p>
                            {
                              // event.end is exclusive; subtract a day to get the inclusive last day.
                              (() => {
                                const inclusiveEnd = dayjs(event.end).subtract(1, 'day')
                                return inclusiveEnd.isSame(event.start, 'day')
                                  ? dayjs(event.start).format('MMMM DD, YYYY')
                                  : dayjs(event.start).format('MMMM DD, YYYY')+' - '+inclusiveEnd.format('MMMM DD, YYYY')
                              })()
                            }
                          </p>
                        </div>
                      </li>
                    )
                  }
                  {/* <li>Accounts Payable - 30 Mar 2026</li>
                  <li>Meeting - 2 Apr 2026</li>
                  <li>Filing & Documentation - 23 Apr 2026</li> */}
                </ul>
                {
                  !upcomingEvents.length &&
                  <p className={scss.emptyNote}>No upcoming schedules yet.</p>
                }
              </div>
              {
                schedCategories?.length ?
                <div className={scss.sideCard+' '+scss.legends}>
                  <h3>Categories</h3>
                  <ul>
                    {schedCategories?.map((category: { id: number,  name: string, color: string }) =>
                      <li key={category.id}>
                        <div  style={{backgroundColor: category.color}} className={scss.categoryColor}></div>
                        {category.name}
                      </li>
                    )}
                  </ul>
                </div>
                : null
              }
            </aside>
            {/* CALENDAR */}
            {
              mounted &&
              <div className={scss.calendarContainer}>
                <div className={scss.calender}>
                  <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView="dayGridMonth"
                    events={events}
                    editable={true}
                    selectable={true}
                    eventClick={handleEventClick}
                    dateClick={handleDateClick}
                    contentHeight={calendarHeight}
                  />
                </div>
              </div>
            }
            {/* FEEDBACK / BUG REPORT — not wired to a real backend feature yet, hidden until implemented.
            <div className={scss.scheduleBox}>
              <div className={scss.feedbackActions}>
                <button className={scss.button+' '+scss.btnblue}
                  onClick={() =>
                    handleOpenReport({
                      name: 'Juan Dela Cruz',
                      email: 'juan@example.com',
                      description: 'The dashboard chart fails to load.',
                      images: ['https://example.com/screenshot.png'],
                      review_type: 'feedback',
                    })
                  }
                >
                  Add Feedback
                </button>
                <button
                  className={scss.button + ' ' + scss.btnorange}
                  onClick={() =>
                    handleOpenReport({
                      name: 'Juan Dela Cruz',
                      email: 'juan@example.com',
                      description: 'The dashboard chart fails to load.',
                      images: ['https://example.com/screenshot.png'],
                      review_type: 'bug',
                    })
                  }
                >
                  Report a bug
                </button>
              </div>
              <div className={scss.boxWrapper}>
                <div className={scss.box}>

                </div>
              </div>
              <div className={scss.boxWrapper}>
                <div className={scss.box}>

                </div>
              </div>
              <div className={scss.boxWrapper}>
                <div className={scss.box}>

                </div>
              </div>
              <div className={scss.box}>

              </div>
            </div>
            */}
          </div>
        </div>
        <ScheduleFormModal
          open={isModalOpen}
          onCancel={() => {
              handleCloseModal()
              setDoc({
                ...doc,
                selectedCategory: {
                  id: null,
                  name: '',
                  color: ''
                },
                client: {
                  id: null,
                  last_name: '',
                  first_name: '',
                  trade_name: '',
                  registered_name: '',
                }
              })
              setDashboard(initDashboard)
          }}
          dashboard={dashboard}
          isEditMode={isEditMode}
          setIsEditMode={setIsEditMode}
          isPro={isPro}
          loader={loader}
          doc={doc}
          clientArr={clientArr}
          clientLoader={clientLoader}
          categorySearch={categorySearch}
          categoryLoader={categoryLoader}
          displayCategory={displayCategory}
          schedCategories={schedCategories}
          setCategorySearch={setCategorySearch}
          setDisplayCategory={setDisplayCategory}
          handleBlur={handleBlur}
          handleChange={handleChange}
          handleResubmit={handleResubmit}
          handleSubmit={handleSubmit}
          handleDate={handleDate}
          handleTimeFrom={handleTimeFrom}
          handleTimeTo={handleTimeTo}
          handleToggle={handleToggle}
          handleSelectClient={handleSelectClient}
          handleSelectCategory={handleSelectCategory}
          handleDeleteRecord={handleDeleteRecord}
        />
        <FeedbackReportModal
          open={isReportModalOpen}
          onCancel={() => setIsReportModalOpen(false)}
          loader={loader}
          selectedReport={selectedReport}
          review={review}
          handleBlur={handleBlur}
          handleReviewChange={handleReviewChange}
          handleResubmit={handleResubmit}
          handleSubmit={handleSubmit}
        />
      </div>
  )
}
export const getServerSideProps: GetServerSideProps<PageProps> = async (context: GetServerSidePropsContext) => {
  const session = await getSession(context) as Session
  if (!session?.user) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    }
  }

  return {
    props: { session }
  }
}

Dashboard_V.getLayout = (page: ReactElement) => <CMS_Layout spacious>{page}</CMS_Layout>;
export default Dashboard_V;