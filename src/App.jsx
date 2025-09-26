import "./App.css";
import TodosPage from "./pages/TodosPage.jsx";
import Header from "./shared/Header.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import { useEffect, useState, useCallback, useReducer } from "react";
import { useLocation, Routes, Route } from "react-router-dom";

import {
  reducer as todosReducer,
  actions as todoActions,
  initialState as initialTodoState,
} from "./reducers/todos.reducer";

const url = `https://api.airtable.com/v0/${import.meta.env.VITE_BASE_ID}/${import.meta.env.VITE_TABLE_NAME}`;
const token = `Bearer ${import.meta.env.VITE_PAT}`;

function App() {
  //Reducer for main list
  const [todoState, dispatch] = useReducer(todosReducer, initialTodoState);

  const [title, setTitle] = useState("");
  const location = useLocation();

  useEffect(() => {
    switch (location.pathname) {
      case "/":
        setTitle("Todo List");
        break;
      case "/about":
        setTitle("About");
        break;
      default:
        setTitle("Not Found");
    }
  }, [location]);
  useEffect(() => {
    const fetchTodos = async () => {
      dispatch({ type: todoActions.fetchTodos });
      //setIsLoading(true);
      const options = { method: "GET", headers: { Authorization: token } };
      console.log(options);
      try {
        const resp = await fetch(
          encodeUrl(
            todoState.sortField,
            todoState.sortDirection,
            todoState.queryString
          ),
          options
        );
        if (!resp.ok) {
          throw new Error(resp.status);
        }
        const response = await resp.json();
        dispatch({ type: todoActions.loadTodos, records: response.records });
      } catch (error) {
        dispatch({
          type: todoActions.setLoadError,
          error: { message: error.message },
        });
        //setErrorMessage(error.message);
      } /*finally {
        setIsLoading(false);
      }*/
    };
    fetchTodos();
  }, [todoState.sortDirection, todoState.sortField, todoState.queryString]);

  const encodeUrl = useCallback(() => {
    let searchQuery = "";
    let sortQuery = `sort[0][field]=${todoState.sortField}&sort[0][direction]=${todoState.sortDirection}`;

    if (todoState.queryString) {
      searchQuery = `&filterByFormula=SEARCH("${todoState.queryString}",+title)`;
    }
    return encodeURI(`${url}?${sortQuery}${searchQuery}`);
  }, [todoState.sortField, todoState.sortDirection, todoState.queryString]);

  async function apiCall(method, bodyData) {
    const options = {
      method: method,
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(bodyData),
    };

    const resp = await fetch(
      encodeUrl(
        todoState.sortField,
        todoState.sortDirection,
        todoState.queryString
      ),
      options
    );

    if (!resp.ok) {
      throw new Error(resp.status);
    }

    return await resp;
  }

  async function addTodo(newTodo) {
    const payload = {
      records: [
        { fields: { title: newTodo.title, isCompleted: newTodo.isCompleted } },
      ],
    };
    console.log(JSON.stringify(payload));

    try {
      dispatch({ type: todoActions.startRequest });
      //setIsSaving(true);
      const resp = await apiCall("POST", payload);

      const { records } = await resp.json();

      dispatch({ type: todoActions.addTodo, records: records });
    } catch (error) {
      console.log(error);
      dispatch({
        type: todoActions.setLoadError,
        error: { message: error.message },
      });
      //setErrorMessage(error.message);
    } finally {
      dispatch({ type: todoActions.endRequest });
    }
  }

  async function completeTodo(id) {
    const originalTodo = todoState.todoList.find((todo) => todo.id === id);
    const payload = {
      records: [
        {
          id: originalTodo.id,
          fields: {
            title: originalTodo.title,
            isCompleted: true,
          },
        },
      ],
    };

    try {
      dispatch({ type: todoActions.startRequest });
      const resp = await apiCall("PATCH", payload);
    } catch (error) {
      console.log(error);

      dispatch({
        type: todoActions.setLoadError,
        error: { message: `${error.message}. Reverting todo...` },
      });
      //setErrorMessage(`${error.message}. Reverting todo...`);
      dispatch({ type: todoActions.revertTodo, editedTodo: originalTodo });
      /*const revertedTodos = todoList.map((todo) => {
        if (todo.id === originalTodo.id) {
          return originalTodo;
        } else {
          return todo;
        }
      });
      setTodoList(revertedTodos);*/
    } finally {
      dispatch({ type: todoActions.endRequest });
    }
    dispatch({ type: todoActions.completeTodo, id: id });

    /*const updatedTodos = todoList.map((todo) => {
      if (todo.id === id) {
        return { ...todo, isCompleted: true };
      }
      return todo;
    });
    setTodoList(updatedTodos);*/
  }

  const updateTodo = async (editedTodo) => {
    const originalTodo = todoState.todoList.find(
      (todo) => todo.id === editedTodo.id
    );

    const payload = {
      records: [
        {
          id: editedTodo.id,
          fields: {
            title: editedTodo.title,
            isCompleted: editedTodo.isCompleted,
          },
        },
      ],
    };

    try {
      const resp = await apiCall("PATCH", payload);
    } catch (error) {
      dispatch({
        type: todoActions.setLoadError,
        error: { message: `${error.message}. Reverting todo...` },
      });
      //setErrorMessage(`${error.message}. Reverting todo...`);
      dispatch({ type: todoActions.revertTodo, editedTodo: originalTodo });
      /*const revertedTodos = todoList.map((todo) => {
        if (todo.id === originalTodo.id) {
          return originalTodo;
        } else {
          return todo;
        }
      });
      setTodoList(revertedTodos);*/
    } /*finally {
      setIsSaving(false);
    }*/

    dispatch({ type: todoActions.updateTodo, editedTodo: editedTodo });
    /*
    const updatedTodos = todoList.map((todo) => {
      if (todo.id === editedTodo.id) {
        return { ...editedTodo };
      }
      return todo;
    });
    setTodoList(updatedTodos);*/
  };
  return (
    <div>
      <Header title={title}></Header>
      <Routes>
        <Route
          path="/"
          element={
            <TodosPage
              todoState={todoState}
              addTodo={addTodo}
              completeTodo={completeTodo}
              updateTodo={updateTodo}
              dispatch={dispatch}
              todoActions={todoActions}
            />
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
