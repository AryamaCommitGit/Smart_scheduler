# Smart_scheduler
Final year Project build with SARVAM_AI


# Smart Scheduler

## Overview

Smart Scheduler is an AI-assisted task scheduling application that helps users organize their daily activities efficiently. It generates optimized schedules based on task priority, deadlines, and available time, enabling users to improve productivity and manage their workload effectively.

## Features

* Create, update, and delete tasks.
* Assign priorities and deadlines to tasks.
* Automatically generate optimized schedules.
* AI-powered task recommendations.
* User-friendly dashboard for managing daily activities.
* Track completed and pending tasks.
* Responsive interface for desktop and mobile devices.

## Tech Stack

**Frontend**

* HTML
* CSS
* JavaScript

**Backend**

* Node.js
* Express.js

**Database**

* MongoDB

**AI Integration**

* OpenAI API / AI-based scheduling logic

## Project Structure

```text
Smart-Scheduler/
│── public/              # Static assets
│── views/               # Frontend pages
│── routes/              # API routes
│── controllers/         # Business logic
│── models/              # Database models
│── middleware/          # Middleware
│── config/              # Configuration files
│── app.js               # Application entry point
│── package.json         # Project dependencies
│── README.md
```

## Installation

1. Clone the repository:

```bash
git clone https://github.com/your-username/Smart-Scheduler.git
```

2. Navigate to the project directory:

```bash
cd Smart-Scheduler
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file and configure the required environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
OPENAI_API_KEY=your_api_key
```

5. Start the application:

```bash
npm start
```

For development:

```bash
npm run dev
```

## Usage

1. Register or log in.
2. Add your daily tasks with deadlines and priorities.
3. Generate an optimized schedule.
4. Review AI recommendations and adjust tasks if needed.
5. Track your progress by marking tasks as completed.

## Future Enhancements

* Calendar integration (Google Calendar, Outlook).
* Email and push notifications.
* Team collaboration features.
* Recurring task management.
* Analytics dashboard for productivity insights.
* Mobile application support.

## Contributing

Contributions are welcome. Feel free to fork the repository, create a feature branch, and submit a pull request.

## License

This project is licensed under the MIT License.

## Author

**Nikhil Mishra**
