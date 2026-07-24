import React, { useState } from "react";
import "./Contact.css";

const Contact = () => {
  const [user, setUser] = useState({
    Name: "",
    email: "",
    subject: "",
    message: "",
  });
  let names, values;
  const data = (e) => {
    values = e.target.value;
    names = e.target.name;
    setUser({ ...user, [names]: values });
  };

  const send = async (e) => {
    const { Name, email, subject, message } = user;
    e.preventDefault();
    const option = {
      method: "POST",
      Headers: {
        "Content-Type": "aplication/json",
      },
      body: JSON.stringify({
        Name,
        email,
        subject,
        message,
      }),
    };
    const send = await fetch(
      "https://react-ecommerce-contact-d4a7b-default-rtdb.firebaseio.com/message.json",
      option
    );
    if (send) {
      alert("Message send");
    } else {
      alert("Error Occoured Message !");
    }
  };
  return (
    <>
      <div className="contact">
        <div className="container">
          <div className="form">
            <h2># Contact us</h2>
            <form method="POST">
              <div className="box">
                <div className="label">
                  <h4>Name</h4>
                </div>
                <div className="input">
                  <input
                    type="text"
                    placeholder="Name"
                    value={user.Name}
                    name="Name"
                    onChange={data}
                  />
                </div>
              </div>
              <div className="box">
                <div className="label">
                  <h4>E-mail</h4>
                </div>
                <div className="input">
                  <input
                    type="text"
                    placeholder="E-mail"
                    value={user.email}
                    name="email"
                    onChange={data}
                  />
                </div>
              </div>
              <div className="box">
                <div className="label">
                  <h4>subject</h4>
                </div>
                <div className="input">
                  <input
                    type="text"
                    placeholder="subject"
                    value={user.subject}
                    name="subject"
                    onChange={data}
                  />
                </div>
              </div>
              <div className="box">
                <div className="label">
                  <h4>message</h4>
                </div>
                <div className="input">
                  <textarea
                    placeholder="message !"
                    value={user.message}
                    name="message"
                    onChange={data}
                  ></textarea>
                </div>
              </div>
              <button type="Submit"  onClick={send}>
              Submit
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;
