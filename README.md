# Frolic - Event Management System

**Frolic** is a comprehensive full-stack web application designed to streamline the management of institutional events. It provides a platform for administrators to manage institutes, departments, and events, while offering students and participants a seamless experience to browse events, register, and view results.

## 🚀 Key Features

*   **Role-Based Access Control**: Secure authentication and authorization for Admins, Coordinators, and Students.
*   **Event Management**: Create, update, and delete events with detailed descriptions and schedules.
*   **Institute & Department Management**: Organize events under specific institutes and departments.
*   **Participant Dashboard**: Personalized dashboard for students to track registered events and results.
*   **Admin Dashboard**: Powerful tools for managing users, groups, and overall system data.
*   **Result Publishing**: Real-time publication of event winners and results.
*   **Responsive Design**: Built with React and Bootstrap for a modern, mobile-friendly interface.

## 🛠️ Tech Stack

### Frontend
*   **React** (v19) - Component-based UI library.
*   **Vite** - Next-generation frontend tooling.
*   **React Bootstrap** - Responsive UI framework.
*   **React Router Dom** - Client-side routing.
*   **Axios** - HTTP client for API requests.

### Backend
*   **Node.js** - JavaScript runtime environment.
*   **Express.js** - Web framework for Node.js.
*   **MongoDB** - NoSQL database for flexible data storage.
*   **Mongoose** - ODM library for MongoDB.
*   **JWT & BcryptJS** - Secure authentication and password hashing.

## ⚙️ Prerequisites

Before running the project, ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [MongoDB](https://www.mongodb.com/) (Local instance or Atlas URI)

## 📦 Installation & Setup

Clone the repository to your local machine:

```bash
git clone https://github.com/Vidhya-Mehta-28/Frolic.git
cd Frolic
```

### 1. Backend Setup

Navigate to the `Backend` directory and install dependencies:

```bash
cd Backend
npm install
```

Create a `.env` file in the `Backend` directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/frolic
JWT_SECRET=your_jwt_secret_key_here
```

Start the backend server:

```bash
# For development (using nodemon)
npm run dev

# For production
npm start
```
The server will start on `http://localhost:5000`.

### 2. Frontend Setup

Open a new terminal, navigate to the `Frontend` directory, and install dependencies:

```bash
cd ../Frontend
npm install
```

Start the frontend development server:

```bash
npm run dev
```
The application will be available at the URL provided by Vite (typically `http://localhost:5173`).

## 📖 API Documentation

The backend exposes the following RESTful APIs. All base URLs start with `http://localhost:5000/api`.

### 🔑 Authentication (`/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/register` | Register a new user | No |
| POST | `/login` | Authenticate and get token | No |
| GET | `/profile` | Get current user profile | Yes |
| PUT | `/profile/:id` | Update user profile | No |
| DELETE | `/profile/:id` | Delete user | No |
| GET | `/users` | Get all users | No |
| GET | `/users/:id` | Get user by ID | No |

### 🏢 Institutes (`/institutes`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all institutes | No |
| POST | `/` | Create a new institute | Admin |
| GET | `/:id` | Get institute details | No |
| PUT | `/:id` | Update institute details | Admin |
| DELETE | `/:id` | Delete an institute | Admin |
| GET | `/:id/summary` | Get institute event/participant counts | No |
| GET | `/:id/departments` | List departments in an institute | No |

### 🏬 Departments (`/departments`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all departments | No |
| POST | `/` | Create a new department | Admin |
| GET | `/:id` | Get department details | No |
| PUT | `/:id` | Update department details | Admin |
| DELETE | `/:id` | Delete a department | Admin |
| GET | `/:id/events` | List events in a department | No |

### 📅 Events (`/events`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all events (Search/Filter) | No |
| POST | `/` | Create a new event | Coordinator |
| GET | `/:id` | Get event details | No |
| PUT | `/:id` | Update event details | Coordinator |
| DELETE | `/:id` | Delete an event | Coordinator |
| GET | `/:id/summary` | Get group/participant counts | No |
| GET | `/:eventId/groups` | List groups in an event | No |
| POST | `/:eventId/groups` | Create group in an event | No |
| GET | `/:eventId/winners` | List winners for an event | No |
| POST | `/:eventId/winners` | Set winner for an event | Coordinator |

### 👥 Groups (`/groups`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all groups | No |
| GET | `/:id` | Get group details | No |
| PUT | `/:id` | Update group (Payment/Presence) | Coordinator |
| DELETE | `/:id` | Delete a group | Coordinator |
| GET | `/:groupId/participants`| List participants in a group | No |
| POST | `/:groupId/participants`| Register participant to group | Coordinator |

### 🏃 Participants (`/participants`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all participants | No |
| GET | `/:id` | Get participant details | No |
| PUT | `/:id` | Update participant details | Coordinator |
| DELETE | `/:id` | Remove participant | Coordinator |

### 🏆 Winners (`/winners`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/` | List all winners | No |
| GET | `/:id` | Get winner entry details | No |
| PUT | `/:id` | Update winner entry | Coordinator |
| DELETE | `/:id` | Delete winner entry | Coordinator |

### 📊 Dashboard (`/dashboard`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/stats` | System-wide statistics | Admin |
| GET | `/recent` | Recent user registrations | Admin |

> [!NOTE]
> For endpoints requiring authentication, provide the JWT token in the header:
> `Authorization: Bearer <your_token>`

## 🤝 Contribution

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the ISC License.
