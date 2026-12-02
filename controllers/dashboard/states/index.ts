const initScheduleObj = {
    id: null,
    title: '',
    client_id: null,
    category: {
        id: null,
        name: '',
        color: ''
    },
    description: '',
    schedule: null,
    schedule_date_to: '',
    schedule_date_from: '',
    timeFrom: null,
    timeTo: null,
}
const initDashboard = {
    scheduleArr: [],
    scheduleErr: {
        title: '',
        client: '',
        category: '',
        description: '',
        endDateTime: '',
        startDateTime: '',
        timeFrom: '',
        timeTo: ''
    },
    totalSchedules: 0,
    scheduleObj: initScheduleObj,
}

export {
    initDashboard,
    initScheduleObj
};