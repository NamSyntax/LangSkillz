<%@ Page Title="Home" Language="C#" MasterPageFile="~/Site.Master" AutoEventWireup="true" CodeBehind="Default.aspx.cs" Inherits="LangSkillz._Default" %>

<asp:Content ID="BodyContent" ContentPlaceHolderID="MainContent" runat="server">
    <main class="pt-5 mt-4">
        <section class="bg-success text-white rounded-3 px-4 py-5 p-md-5" aria-labelledby="home-title">
            <img src="Image/learnskillz.svg" alt="" width="56" height="56" class="mb-3" />
            <h1 id="home-title" class="display-5 fw-bold">LearnSkillz</h1>
            <p class="lead">Explore a subject, study a short lesson and put it into practice.</p>
            <asp:Label ID="welcomeMessage" runat="server" Visible="false" CssClass="fw-bold">Welcome back to LearnSkillz!</asp:Label>
            <div class="d-flex flex-wrap gap-2">
                <asp:HyperLink ID="registerButton" runat="server" NavigateUrl="~/Account/Register.aspx" CssClass="btn btn-light">Create an account</asp:HyperLink>
                <asp:HyperLink ID="loginButton" runat="server" NavigateUrl="~/Account/Login.aspx" CssClass="btn btn-outline-light">Log in</asp:HyperLink>
            </div>
        </section>
        <div class="row g-4 my-2">
            <section class="col-md-6">
                <h2 class="h4">For students</h2>
                <p>Choose a course, work through the lessons and check your answers to practice questions.
                    Find your courses again under My Enrolled Courses.</p>
            </section>
            <section class="col-md-6">
                <h2 class="h4">For instructors</h2>
                <p>Build a course one lesson at a time. Add examples and multiple-choice questions to help students check what they understand.</p>
            </section>
        </div>
    </main>
</asp:Content>
