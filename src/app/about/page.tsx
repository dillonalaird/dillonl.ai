/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import InnerPage from "@/app/_components/inner-page";

export const metadata: Metadata = {
  title: "About | Dillon Laird",
  description: "Dillon Laird: work, publications and projects.",
};

export default function AboutPage() {
  return (
    <InnerPage
      title="About"
      place={1}
      accent="#1b5a8f"
      still="/assets/fly/parliament-sunset.jpg"
    >
      <div className="who">
        <img src="/assets/self.jpg" alt="Dillon Laird" />
        <p>I currently work at Anthropic as a Member of Technical Staff.</p>
      </div>
      <ol className="jobs">
        <li>
          <div>
            <h3>
              <img src="/assets/anthropic_logo.jpeg" alt="" />
              Anthropic
            </h3>
            <time>2026 to now</time>
          </div>
          <ul>
            <li>Working on vision / multimodal research.</li>
          </ul>
        </li>
        <li>
          <div>
            <h3>
              <img src="/assets/landing_ai_logo.jpeg" alt="" />
              LandingAI
            </h3>
            <time>2017 to 2026</time>
          </div>
          <ul>
            <li>
              Led development of{" "}
              <a
                href="https://github.com/landing-ai/vision-agent"
                target="_blank"
                rel="noopener noreferrer"
              >
                VisionAgent
              </a>
              , an agentic framework for generating and executing visual AI
              pipelines (detection, segmentation, OCR, counting) from natural
              language prompts. A highly iterative PoC built in the early days
              of agents.
            </li>
            <li>
              Co-created{" "}
              <a
                href="https://www.datacentricai.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Data-Centric AI methodology
              </a>{" "}
              with{" "}
              <a
                href="https://www.andrewng.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Andrew Ng
              </a>{" "}
              and{" "}
              <a
                href="https://www.ivanzhou.me/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ivan Zhou
              </a>
              ; helped develop the core concepts and integrated them into our{" "}
              <a
                href="https://landing.ai/landinglens"
                target="_blank"
                rel="noopener noreferrer"
              >
                LandingLens
              </a>{" "}
              platform where they were adopted by enterprise customers.
            </li>
            <li>
              Built and scaled the machine learning engineering team from
              day-one to 11 SWE/MLEs; owned hiring, technical direction, and
              core ML modeling and infrastructure for{" "}
              <a
                href="https://landing.ai/landinglens"
                target="_blank"
                rel="noopener noreferrer"
              >
                LandingLens
              </a>
              .
            </li>
          </ul>
        </li>
        <li>
          <div>
            <h3>
              <img src="/assets/stanford_university_logo.jpeg" alt="" />
              Stanford
            </h3>
            <time>2016 to 2019</time>
          </div>
          <ul>
            <li>
              Worked in{" "}
              <a
                href="https://www.andrewng.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Andrew Ng&apos;s
              </a>{" "}
              lab with{" "}
              <a
                href="https://pranavrajpurkar.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Pranav Rajpurkar
              </a>{" "}
              and{" "}
              <a
                href="https://jirvin16.github.io/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Jeremy Irvin
              </a>{" "}
              on AI applications for medical imaging including{" "}
              <a
                href="https://stanfordmlgroup.github.io/competitions/mura/"
                target="_blank"
                rel="noopener noreferrer"
              >
                MURA
              </a>
              .
            </li>
            <li>
              Was a member of the first ML bootcamp led by{" "}
              <a
                href="https://awnihannun.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Awni Hannun
              </a>
              ,{" "}
              <a
                href="https://cs.stanford.edu/~zxie/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ziang Xie
              </a>{" "}
              and{" "}
              <a
                href="https://avati.github.io/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Anand Avati
              </a>
              . Worked on a variety of projects listed below in Selected
              Projects.
            </li>
          </ul>
        </li>
        <li>
          <div>
            <h3>
              <img src="/assets/pitchbook_logo.jpeg" alt="" />
              PitchBook
            </h3>
            <time>2015 to 2016</time>
          </div>
          <ul>
            <li>
              Built company search and similarity systems using distributed word
              and entity embeddings.
            </li>
            <li>
              Developed CRF-based information extraction pipelines for private
              company news.
            </li>
          </ul>
        </li>
        <li>
          <div>
            <h3>
              <img src="/assets/society_consulting_logo.jpeg" alt="" />
              Society Consulting
            </h3>
            <time>2014 to 2015</time>
          </div>
          <ul>
            <li>
              Developed integer linear programming software for supply chain
              optimization.
            </li>
          </ul>
        </li>
        <li>
          <div>
            <h3>
              <img src="/assets/university_of_washington_logo.jpeg" alt="" />
              University of Washington
            </h3>
            <time>2010 to 2014</time>
          </div>
          <ul>
            <li>
              Worked with{" "}
              <a
                href="https://emilybfox.su.domains/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Emily Fox
              </a>
              ,{" "}
              <a
                href="https://nfoti.github.io/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Nick Foti
              </a>{" "}
              and{" "}
              <a
                href="https://jasonxu90.github.io/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Jason Xu
              </a>{" "}
              on{" "}
              <a
                href="https://papers.nips.cc/paper_files/paper/2014/hash/63ed2c35352753435bf749c40b0ce171-Abstract.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                variational methods for hidden Markov models
              </a>{" "}
              and{" "}
              <a
                href="https://github.com/dillonalaird/pysvihmm"
                target="_blank"
                rel="noopener noreferrer"
              >
                code
              </a>
              .
            </li>
          </ul>
        </li>
      </ol>
      <div className="two">
        <section>
          <h2>Publications</h2>
          <ul className="works">
            <li>
              <h3>
                MURA: Large Dataset for Abnormality Detection in Musculoskeletal
                Radiographs
              </h3>
              <p>
                P Rajpurkar, J Irvin, A Bagul, D Ding, T Duan, H Mehta, B Yang,
                K Zhu, <b>D Laird</b>, R. L. Ball, C Langlotz, K Shpanskaya, M.
                P. Lungren, A. Y. Ng
              </p>
              <p>
                arXiv 2017.{" "}
                <a
                  href="https://arxiv.org/abs/1712.06957"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Paper
                </a>
              </p>
            </li>
            <li>
              <h3>Stochastic Variational Inference for Hidden Markov Models</h3>
              <p>
                N. J. Foti, J Xu, <b>D Laird</b>, E. B. Fox
              </p>
              <p>
                NeurIPS 2014.{" "}
                <a
                  href="https://proceedings.neurips.cc/paper_files/paper/2014/file/63ed2c35352753435bf749c40b0ce171-Paper.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Paper
                </a>
                ,{" "}
                <a
                  href="https://github.com/dillonalaird/pysvihmm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Code
                </a>
              </p>
            </li>
          </ul>
        </section>
        <section>
          <h2>Selected Projects</h2>
          <ul className="works">
            <li>
              <h3>Vision Agent</h3>
              <p>
                <b>D Laird</b>, Y Cao, S Jagadeesan, H. N. Phan, A. Y. Ng
              </p>
              <p>
                February 2024. <a href="/posts/vision-agent">Project</a>,{" "}
                <a
                  href="https://github.com/landing-ai/vision-agent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Code
                </a>
              </p>
            </li>
            <li>
              <h3>Data-Centric AI Competition</h3>
              <p>
                A. Y. Ng, <b>D Laird</b>, L He
              </p>
              <p>
                August 2021.{" "}
                <a
                  href="https://https-deeplearning-ai.github.io/data-centric-comp/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Project
                </a>
              </p>
            </li>
            <li>
              <h3>Using satellite imagery to predict health</h3>
              <p>
                J Irvin, <b>D Laird</b>, P Rajpurkar
              </p>
              <p>
                June 2017.{" "}
                <a
                  href="https://cs231n.stanford.edu/reports/2017/pdfs/559.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Paper
                </a>
              </p>
            </li>
            <li>
              <h3>Autoregressive Attention for Parallel Sequence Modeling</h3>
              <p>
                <b>D Laird</b>, J Irvin
              </p>
              <p>
                March 2017.{" "}
                <a
                  href="https://web.stanford.edu/class/archive/cs/cs224n/cs224n.1174/reports/2755456.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Paper
                </a>
              </p>
            </li>
            <li>
              <h3>Deep Q-Learning with Recurrent Neural Networks</h3>
              <p>
                C Chen, V Ying, <b>D Laird</b>
              </p>
              <p>
                December 2016.{" "}
                <a
                  href="https://cs229.stanford.edu/proj2016/report/ChenYingLaird-DeepQLearningWithRecurrentNeuralNetwords-report.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Paper
                </a>
                ,{" "}
                <a
                  href="https://github.com/dillonalaird/deep-rl-tensorflow"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Code
                </a>
              </p>
            </li>
          </ul>
        </section>
      </div>
    </InnerPage>
  );
}
